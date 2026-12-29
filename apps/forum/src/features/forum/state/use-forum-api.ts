import { useQueryClient } from '@tanstack/react-query';
import {
  beginBusinessRequest,
  protectedQueryKey,
  useSessionCanAct,
  useSessionStore,
} from '@wisepen/auth';

import { useCurrentUserProfile } from '@/features/account';

import { createForumApi } from '../apis/forum-api';
import { getForumCommunityRole } from '../lib/forum-community-permissions';
import { getForumCommunityById } from './forum-community';
import { getForumPostById } from './forum-feed';
import { getPostModeration, useForumPostModerationStore } from './forum-moderation';

export function useForumApi() {
  const access = useSessionStore((state) => state.access);
  const enabled = useSessionCanAct();
  const client = useQueryClient();
  const profile = useCurrentUserProfile();
  const username = profile.username ?? '';
  const scope = access.status === 'authenticated' ? access.scope : -1;
  const key = [...protectedQueryKey(scope), 'forum'] as const;
  const community = (id: string) =>
    getForumCommunityById(getForumPostById(id)?.communityId ?? 'campus');
  const moderation = (id: string) =>
    getPostModeration(useForumPostModerationStore.getState().entries, id);
  const api = createForumApi({
    viewer: {
      uid: access.status === 'authenticated' ? access.userId : '',
      username,
      displayName: profile.displayName ?? username,
    },
    canAct: () => Boolean(username && beginBusinessRequest(scope)),
    canRead: (id) =>
      !moderation(id).removed || getForumCommunityRole(community(id), username) !== null,
    isLocked: (id) => Boolean(moderation(id).locked || community(id).status === 'archived'),
  });
  return {
    api,
    key,
    enabled: enabled && Boolean(username),
    refresh: () => client.invalidateQueries({ queryKey: key }),
    resetPages: () => client.resetQueries({ queryKey: key }),
  };
}
