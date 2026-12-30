import { isCancelledError } from '@tanstack/react-query';
import { create } from 'zustand';

import { ApiError } from '../apis/request';
import { login, type LoginRequest, logout } from '../apis/session-api';
import { currentUserFilter, currentUserQuery } from './current-user-query';
import { protectedQueryKey, queryClient } from './query-client';

type SessionSignal = 'login' | 'logout' | 'expired';
type SignOutFailure =
  | { result: 'refused' }
  | { result: 'unconfirmed'; userId?: string }
  | { result: 'still-signed-in'; userId: string };
type SignOutStatus =
  { status: 'idle' | 'pending' } | ({ status: 'error'; error: ApiError } & SignOutFailure);
type IdentityRecovery = { status: 'checking' } | { status: 'error'; error: ApiError };
type Arrival = 'regular' | 'resume' | 'home';
type EndedSession = { kind: 'logout' } | { kind: 'expired'; userId: string; canResume: boolean };
type PreviousIdentity = { kind: 'confirmed'; userId: string; arrival: Arrival } | EndedSession;

interface SignInContinuation {
  username: string;
  signal: AbortSignal;
  onConfirmed: () => void;
}

export interface AuthenticatedSession {
  status: 'authenticated';
  userId: string;
  scope: number;
  arrival: Arrival;
  recovery?: IdentityRecovery;
}

export interface BusinessRequestSession {
  scope: number;
  recheckVersion: number;
}

type AnonymousSession =
  | { status: 'anonymous'; reason: 'initial' | 'logout' | 'credentials-changed' }
  | { status: 'anonymous'; reason: 'expired'; resumeUserId?: string };

export type SessionAccess =
  | { status: 'checking'; anonymous?: AnonymousSession }
  | AnonymousSession
  | AuthenticatedSession
  | { status: 'restricted'; error: ApiError }
  | { status: 'login-unconfirmed'; error: ApiError }
  | { status: 'error'; error: ApiError };

type IdentityCheck = 'ordinary' | 'after-login' | SessionSignal;

interface SessionStore {
  access: SessionAccess;
  confirmedNickname?: { scope: number; value: string | null };
  signingIn: boolean;
  signOutStatus: SignOutStatus;
  setActive: (active: boolean) => void;
  setFrozen: (frozen: boolean) => void;
  setBroadcast: (broadcast?: (signal: SessionSignal) => void) => void;
  receiveSignal: (signal: SessionSignal) => void;
  becameVisible: () => void;
  recheckAnonymousSession: () => void;
  completeArrival: (session: AuthenticatedSession) => void;
  beginBusinessRequest: (scope: number) => BusinessRequestSession | undefined;
  recheckBusinessSession: (request: BusinessRequestSession) => void;
  recheckSessionAfterCredentialWrite: (scope: number) => void;
  syncCurrentUserNickname: (scope: number, userId: string, nickname: string | null) => void;
  endBusinessSession: (scope: number) => boolean;
  retryIdentity: () => Promise<void>;
  signIn: (credentials: LoginRequest, continuation?: SignInContinuation) => Promise<void>;
  signOut: () => Promise<void>;
}

const idleSignOut = { status: 'idle' } as const;

function sessionScope({ access }: SessionStore) {
  return access.status === 'authenticated' ? access.scope : undefined;
}

function canUseSession({ access, signOutStatus }: SessionStore) {
  return (
    access.status === 'authenticated' &&
    access.arrival === 'regular' &&
    !access.recovery &&
    signOutStatus.status !== 'pending'
  );
}

export function canSignOut(state: SessionStore) {
  const { access, signOutStatus } = state;
  if (signOutStatus.status === 'pending') return false;
  if (access.status === 'restricted') {
    return (
      signOutStatus.status === 'idle' ||
      (signOutStatus.status === 'error' && signOutStatus.result === 'refused')
    );
  }
  if (access.status !== 'authenticated' || !canUseSession(state)) return false;
  return (
    signOutStatus.status !== 'error' ||
    signOutStatus.result === 'refused' ||
    (signOutStatus.result === 'still-signed-in' && signOutStatus.userId === access.userId)
  );
}

function asApiError(error: unknown) {
  return error instanceof ApiError ? error : new ApiError('network');
}

export const useSessionStore = create<SessionStore>((set, get) => {
  let active = false;
  let frozen = false;
  let writing = false;
  let readVersion = 0;
  let nextScope = 0;
  let recheckVersion = 0;
  let previousIdentity: PreviousIdentity | undefined;
  let identityCheck: IdentityCheck = 'ordinary';
  let broadcast: ((signal: SessionSignal) => void) | undefined;
  let signInContinuation: SignInContinuation | undefined;

  function cancelRead() {
    readVersion++;
    void queryClient.cancelQueries(currentUserFilter);
  }

  function clearCurrentUser() {
    cancelRead();
    queryClient.removeQueries(currentUserFilter);
  }

  function updateAccess(access: SessionAccess, signOutStatus = get().signOutStatus) {
    const oldScope = sessionScope(get());
    const nextScope = access.status === 'authenticated' ? access.scope : undefined;
    set({
      access,
      signOutStatus,
      confirmedNickname: oldScope === nextScope ? get().confirmedNickname : undefined,
    });
    if (oldScope !== undefined && oldScope !== sessionScope(get())) {
      const filter = { queryKey: protectedQueryKey(oldScope) };
      void queryClient.cancelQueries(filter);
      queryClient.removeQueries(filter);
    }
  }

  function endSession(end?: EndedSession, passwordChanged = false) {
    previousIdentity = end;
    signInContinuation = undefined;
    identityCheck = 'ordinary';
    const access: SessionAccess =
      end?.kind === 'expired'
        ? {
            status: 'anonymous',
            reason: 'expired',
            resumeUserId: end.canResume ? end.userId : undefined,
          }
        : {
            status: 'anonymous',
            reason: passwordChanged ? 'credentials-changed' : (end?.kind ?? 'initial'),
          };
    updateAccess(access, idleSignOut);
    clearCurrentUser();
  }

  async function confirmIdentity() {
    if (!active || frozen || writing) return;
    const version = readVersion;
    const nicknameAtStart = get().confirmedNickname;
    const result = await queryClient.query(currentUserQuery).then(
      ({ userId, userInfo }) => ({ ok: true as const, userId, username: userInfo.username }),
      (error: unknown) => ({ ok: false as const, error })
    );
    if (version !== readVersion) return;
    readVersion++;

    if (result.ok) {
      const before = previousIdentity;
      const sameUser = before?.kind === 'confirmed' && before.userId === result.userId;
      let arrival: Arrival = sameUser ? before.arrival : 'regular';
      if (before?.kind === 'expired' && before.userId === result.userId && before.canResume)
        arrival = 'resume';
      else if (before && !sameUser) arrival = 'home';
      const continuation =
        identityCheck === 'after-login' &&
        signInContinuation?.username === result.username &&
        !signInContinuation.signal.aborted
          ? signInContinuation
          : undefined;
      signInContinuation = undefined;
      if (continuation) arrival = 'regular';
      previousIdentity = { kind: 'confirmed', userId: result.userId, arrival };
      identityCheck = 'ordinary';
      const { access, signOutStatus: previousSignOut } = get();
      let signOutStatus = sameUser ? previousSignOut : idleSignOut;
      if (signOutStatus.status === 'error' && signOutStatus.result === 'unconfirmed') {
        signOutStatus =
          signOutStatus.userId === result.userId
            ? { ...signOutStatus, result: 'still-signed-in', userId: result.userId }
            : idleSignOut;
      }
      const scope = sameUser && access.status === 'authenticated' ? access.scope : ++nextScope;
      updateAccess(
        sameUser &&
          access.status === 'authenticated' &&
          access.arrival === arrival &&
          !access.recovery
          ? access
          : { status: 'authenticated', userId: result.userId, scope, arrival },
        signOutStatus
      );
      // 更早发出的身份读取不能覆盖资料页已确认的昵称。
      if (nicknameAtStart && get().confirmedNickname === nicknameAtStart)
        set({ confirmedNickname: undefined });
      continuation?.onConfirmed();
      return result.userId;
    }

    const error = asApiError(result.error);
    if (isCancelledError(result.error) || error.kind === 'cancelled') return;
    const { access, signOutStatus } = get();
    const unconfirmedSignOut =
      signOutStatus.status === 'error' && signOutStatus.result === 'unconfirmed';
    if (error.kind === 'unauthorized') {
      if (access.status === 'checking' && access.anonymous) {
        // 仍未登录时保留同一次注册的会话引用。收到换号信号会先丢弃它。
        set({ access: access.anonymous });
        return;
      }
      if (identityCheck === 'after-login') {
        updateAccess({ status: 'login-unconfirmed', error });
        clearCurrentUser();
        return;
      }
      const before = previousIdentity;
      const leaving = identityCheck === 'logout' || before?.kind === 'logout' || unconfirmedSignOut;
      const localCheck = identityCheck === 'ordinary';
      if (leaving) {
        endSession({ kind: 'logout' });
        if (unconfirmedSignOut && localCheck) broadcast?.('logout');
      } else if (before) {
        const canResume = before.kind === 'expired' ? before.canResume : before.arrival !== 'home';
        endSession({ kind: 'expired', userId: before.userId, canResume });
        if (before.kind === 'confirmed' && localCheck) broadcast?.('expired');
      } else {
        endSession();
      }
    } else if (error.kind === 'forbidden') {
      updateAccess({ status: 'restricted', error });
      clearCurrentUser();
    } else if (access.status === 'authenticated') {
      set({ access: { ...access, recovery: { status: 'error', error } } });
    } else {
      set({ access: { status: 'error', error } });
    }
  }

  function hideIdentity() {
    updateAccess({ status: 'checking' });
    clearCurrentUser();
  }

  function recheck(access: AuthenticatedSession) {
    recheckVersion++;
    set({ access: { ...access, recovery: { status: 'checking' } } });
    void confirmIdentity();
  }

  return {
    access: { status: 'checking' },
    signingIn: false,
    signOutStatus: idleSignOut,
    setActive(nextActive) {
      if (active === nextActive) return;
      active = nextActive;
      if (!active) {
        signInContinuation = undefined;
        hideIdentity();
        return;
      }
      const version = readVersion;
      // StrictMode 会立即清理并重新激活首次挂载的路由。
      queueMicrotask(() => {
        if (version === readVersion) void confirmIdentity();
      });
    },
    setFrozen(nextFrozen) {
      frozen = nextFrozen;
      if (frozen) {
        signInContinuation = undefined;
        hideIdentity();
      } else void confirmIdentity();
    },
    setBroadcast(nextBroadcast) {
      broadcast = nextBroadcast;
    },
    receiveSignal(signal) {
      signInContinuation = undefined;
      if (signal === 'expired' && previousIdentity?.kind === 'expired' && !writing) return;
      if (
        signal !== 'login' &&
        !previousIdentity &&
        !writing &&
        !queryClient.isFetching(currentUserFilter)
      )
        return;
      hideIdentity();
      identityCheck = signal;
      void confirmIdentity();
    },
    becameVisible() {
      const { access } = get();
      if (!active || frozen || writing) return;
      // 后台期间 Cookie 可能已更换，旧请求不能确认本次回到前台的身份。
      if (access.status === 'authenticated') {
        cancelRead();
        recheck(access);
      } else if (access.status === 'checking' && !access.anonymous) {
        cancelRead();
        void confirmIdentity();
      }
    },
    recheckAnonymousSession() {
      const { access } = get();
      if (!active || frozen || writing) return;
      if (access.status !== 'anonymous' && access.status !== 'checking') return;
      const anonymous = access.status === 'anonymous' ? access : access.anonymous;
      if (!anonymous) return;
      cancelRead();
      set({ access: { status: 'checking', anonymous } });
      void confirmIdentity();
    },
    completeArrival(session) {
      if (get().access !== session || previousIdentity?.kind !== 'confirmed') return;
      previousIdentity = { ...previousIdentity, arrival: 'regular' };
      set({ access: { ...session, arrival: 'regular' } });
    },
    beginBusinessRequest(scope) {
      const state = get();
      if (sessionScope(state) === scope && canUseSession(state)) return { scope, recheckVersion };
    },
    recheckBusinessSession(request) {
      const state = get();
      const { access } = state;
      if (
        access.status !== 'authenticated' ||
        access.scope !== request.scope ||
        !canUseSession(state) ||
        request.recheckVersion !== recheckVersion
      )
        return;

      // 同一轮已经发出的业务请求共享一次复查，包括比复查结果更晚到达的 401。
      recheck(access);
    },
    recheckSessionAfterCredentialWrite(scope) {
      const { access } = get();
      if (access.status !== 'authenticated' || access.scope !== scope || !active || frozen) return;
      // 写入前开始的身份读取无法确认服务端是否已经结束会话。
      cancelRead();
      recheck(access);
    },
    syncCurrentUserNickname(scope, userId, nickname) {
      const { access } = get();
      if (access.status === 'authenticated' && access.scope === scope && access.userId === userId)
        set({ confirmedNickname: { scope, value: nickname } });
    },
    endBusinessSession(scope) {
      if (sessionScope(get()) !== scope) return false;
      endSession({ kind: 'logout' }, true);
      broadcast?.('logout');
      return true;
    },
    async retryIdentity() {
      const { access } = get();
      if (!active || frozen || writing) return;
      if (access.status === 'authenticated') {
        if (access.recovery?.status !== 'error') return;
      } else if (
        access.status === 'error' ||
        access.status === 'restricted' ||
        access.status === 'login-unconfirmed'
      ) {
        set({ access: { status: 'checking' } });
      } else {
        return;
      }
      await confirmIdentity();
    },
    async signIn(credentials, continuation) {
      const { access } = get();
      if (
        !active ||
        frozen ||
        writing ||
        (access.status !== 'anonymous' && access.status !== 'login-unconfirmed')
      )
        return;
      signInContinuation = undefined;
      writing = true;
      cancelRead();
      const version = readVersion;
      set({ signingIn: true });
      const result = await login(credentials).then(
        () => undefined,
        (error: unknown) => asApiError(error)
      );
      writing = false;
      set({ signingIn: false });
      if (result) {
        if (version !== readVersion) void confirmIdentity();
        throw result;
      }

      if (version === readVersion) signInContinuation = continuation;
      broadcast?.('login');
      hideIdentity();
      identityCheck = 'after-login';
      await confirmIdentity();
    },
    async signOut() {
      if (!active || frozen || writing || !canSignOut(get())) return;
      const { access, signOutStatus } = get();
      const userId = access.status === 'authenticated' ? access.userId : undefined;
      if (
        access.status === 'authenticated' &&
        signOutStatus.status === 'error' &&
        signOutStatus.result === 'still-signed-in'
      ) {
        cancelRead();
        set({
          access: { ...access, recovery: { status: 'checking' } },
          signOutStatus: { ...signOutStatus, result: 'unconfirmed' },
        });
        const recheckedUserId = await confirmIdentity();
        if (recheckedUserId !== userId || !active || frozen || writing || !canSignOut(get()))
          return;
      }

      writing = true;
      identityCheck = 'ordinary';
      cancelRead();
      const version = readVersion;
      set({ signOutStatus: { status: 'pending' } });
      const result = await logout().then(
        () => undefined,
        (error: unknown) => asApiError(error)
      );
      writing = false;
      if (!result || result.kind === 'unauthorized') {
        if (version !== readVersion) {
          previousIdentity = { kind: 'logout' };
          identityCheck = 'ordinary';
          set({ signOutStatus: idleSignOut });
          broadcast?.('logout');
          await confirmIdentity();
        } else {
          endSession({ kind: 'logout' });
          broadcast?.('logout');
        }
        return;
      }

      if (result.kind === 'forbidden' || result.kind === 'business') {
        set({ signOutStatus: { status: 'error', error: result, result: 'refused' } });
        if (version !== readVersion) await confirmIdentity();
        return;
      }

      const currentAccess = get().access;
      set({
        access:
          currentAccess.status === 'authenticated'
            ? { ...currentAccess, recovery: { status: 'checking' } }
            : currentAccess,
        signOutStatus: { status: 'error', error: result, result: 'unconfirmed', userId },
      });
      await confirmIdentity();
    },
  };
});

export function useSessionAccess() {
  return useSessionStore((state) => state.access);
}

export function useSessionCanAct() {
  return useSessionStore(canUseSession);
}

export function useSessionScope() {
  return useSessionStore(sessionScope);
}

export function isSessionScopeCurrent(scope: number) {
  return sessionScope(useSessionStore.getState()) === scope;
}

export function beginBusinessRequest(scope: number) {
  return useSessionStore.getState().beginBusinessRequest(scope);
}

export function recheckBusinessSession(request: BusinessRequestSession) {
  useSessionStore.getState().recheckBusinessSession(request);
}

export function recheckSessionAfterCredentialWrite(scope: number) {
  useSessionStore.getState().recheckSessionAfterCredentialWrite(scope);
}

export function syncCurrentUserNickname(scope: number, userId: string, nickname: string | null) {
  useSessionStore.getState().syncCurrentUserNickname(scope, userId, nickname);
}

export function endBusinessSession(scope: number) {
  return useSessionStore.getState().endBusinessSession(scope);
}

export function useCompleteSessionArrival() {
  return useSessionStore((state) => state.completeArrival);
}
