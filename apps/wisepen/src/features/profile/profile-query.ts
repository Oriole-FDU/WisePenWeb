import { type QueryClient, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ApiError,
  beginBusinessRequest,
  isSessionScopeCurrent,
  protectedQueryKey,
  recheckBusinessSession,
  requestJson,
  syncCurrentUserNickname,
  useSessionCanAct,
  useSessionStore,
} from '@wisepen/auth';
import {
  createProfileApi,
  type ProfileDetails,
  type ProfileGroup,
  type ProfilePatch,
} from '@wisepen/bff/profile';
import * as React from 'react';

import { canEditProfileField, type ProfileField, visibleProfileFields } from './profile-form-data';

export const profileApi = createProfileApi(requestJson);
export const profileQueryKey = (scope: number) => [...protectedQueryKey(scope), 'profile'] as const;
const profileWrites = new Set<number>();

export async function refreshActiveProfileAfterVerification(client: QueryClient, scope: number) {
  if (!isSessionScopeCurrent(scope) || profileWrites.has(scope)) return;
  const filter = { queryKey: profileQueryKey(scope), exact: true };
  await client.cancelQueries(filter);
  if (!isSessionScopeCurrent(scope) || profileWrites.has(scope)) return;
  if (!client.getQueryCache().find(filter)?.getObserversCount()) {
    client.removeQueries(filter);
    return;
  }
  void client.invalidateQueries({ ...filter, refetchType: 'none' });
  if (beginBusinessRequest(scope)) await client.fetchQuery(profileOptions(scope)).catch(() => {});
}

export class ProfileAccountMismatch extends Error {}

export class ProfileSaveError extends Error {
  constructor(readonly kind: 'conflict' | 'written' | 'unknown') {
    super(kind);
  }
}

function profileOptions(scope: number) {
  return queryOptions({
    queryKey: profileQueryKey(scope),
    queryFn: async (context) => {
      // 严格模式立即重新挂载时，让同一观察者复用本次请求。
      await Promise.resolve();
      const { signal } = context;
      const request = beginBusinessRequest(scope);
      const { access } = useSessionStore.getState();
      if (!request || access.status !== 'authenticated') throw new ApiError('cancelled');

      try {
        const data = await profileApi.getProfile(signal);
        if (!isSessionScopeCurrent(scope) || signal.aborted) throw new ApiError('cancelled');
        if (data.userId !== access.userId) {
          recheckBusinessSession(request);
          throw new ProfileAccountMismatch();
        }
        syncCurrentUserNickname(scope, data.userId, data.nickname);
        return data;
      } catch (error) {
        if (!isSessionScopeCurrent(scope) || signal.aborted) throw new ApiError('cancelled');
        if (error instanceof ApiError && error.kind === 'unauthorized')
          recheckBusinessSession(request);
        throw error;
      }
    },
    staleTime: 0,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    networkMode: 'always',
  });
}

export function useProfile(scope: number) {
  const canAct = useSessionCanAct();
  const client = useQueryClient();
  const query = useQuery({
    ...profileOptions(scope),
    // 每次进入页面仍重新读取。只在资料明确失效时挂起写入，手动刷新不锁定草稿。
    staleTime: Infinity,
    refetchOnMount: 'always',
    enabled: ({ state }) => canAct && !state.error,
  });
  const refreshProfile = React.useCallback(async () => {
    if (!beginBusinessRequest(scope) || profileWrites.has(scope)) throw new ApiError('cancelled');
    await client.cancelQueries({ queryKey: profileQueryKey(scope), exact: true });
    return client.fetchQuery(profileOptions(scope));
  }, [client, scope]);

  React.useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState !== 'visible') return;
      // 保留草稿，等身份复查结束后重新读取只读字段。旧的读取不能恢复写权限。
      const filter = { queryKey: profileQueryKey(scope), exact: true };
      void client.cancelQueries(filter);
      void client.invalidateQueries({ ...filter, refetchType: 'none' });
    }
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [client, scope]);

  async function saveProfile(group: ProfileGroup, patch: ProfilePatch, expected: ProfileDetails) {
    if (profileWrites.has(scope) || !beginBusinessRequest(scope)) throw new ApiError('cancelled');
    profileWrites.add(scope);
    try {
      const filter = { queryKey: profileQueryKey(scope), exact: true };
      const before = client.getQueryState(filter.queryKey);
      if (before?.isInvalidated || before?.error) throw new ProfileSaveError('conflict');
      await client.cancelQueries(filter);
      const request = beginBusinessRequest(scope);
      if (!request) throw new ApiError('cancelled');
      const state = client.getQueryState<ProfileDetails>(filter.queryKey);
      const current = state?.data;
      if (
        !current ||
        state.error ||
        state.isInvalidated ||
        current.userId !== expected.userId ||
        current.identityType !== expected.identityType ||
        current.userStatus !== expected.userStatus
      )
        throw new ProfileSaveError('conflict');

      const keys = Object.keys(patch) as ProfileField[];
      const visible = visibleProfileFields(group, current.identityType);
      if (
        keys.some(
          (field) =>
            !visible.includes(field) ||
            !canEditProfileField(current, field) ||
            current[field] !== expected[field]
        )
      )
        throw new ProfileSaveError('conflict');
      if (keys.every((field) => patch[field] === current[field])) return current;

      try {
        if (group === 'account') await profileApi.updateAccount(patch);
        else await profileApi.updateAcademicProfile(patch);
      } catch (error) {
        if (!isSessionScopeCurrent(scope)) throw new ApiError('cancelled');
        if (error instanceof ApiError) {
          if (error.kind === 'unauthorized') recheckBusinessSession(request);
          const needsNewProfile =
            error.kind === 'forbidden' ||
            error.code === 1221 ||
            error.code === 1222 ||
            error.code === 1231 ||
            error.code === 3311;
          const unknown =
            error.kind === 'timeout' ||
            error.kind === 'network' ||
            error.kind === 'invalid-response' ||
            (error.kind === 'http' && (error.status ?? 0) >= 500);
          if (needsNewProfile || unknown) {
            await client.cancelQueries(filter);
            if (!isSessionScopeCurrent(scope)) throw new ApiError('cancelled');
            void client.invalidateQueries({ ...filter, refetchType: 'none' });
          }
          if (unknown) throw new ProfileSaveError('unknown');
        }
        throw error;
      }
      if (!isSessionScopeCurrent(scope)) throw new ApiError('cancelled');

      await client.cancelQueries(filter);
      try {
        return await client.fetchQuery(profileOptions(scope));
      } catch {
        if (!isSessionScopeCurrent(scope)) throw new ApiError('cancelled');
        throw new ProfileSaveError('written');
      }
    } finally {
      profileWrites.delete(scope);
    }
  }

  const canWrite = canAct && !query.isStale && !query.isError;
  return { query, refreshProfile, saveProfile, canWrite };
}
