import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { type ForumCommunityId, isForumCommunityId } from './forum-community';

const RECENT_COMMUNITIES_KEY = 'wisepen:forum:recent-communities';
const RECENT_COMMUNITIES_LIMIT = 6;
const defaultRecentCommunityIds: readonly ForumCommunityId[] = [
  'frontend',
  'design',
  'photography',
  'campus',
];

interface RecentCommunitiesState {
  communityIds: ForumCommunityId[];
  visitCommunity: (communityId: ForumCommunityId) => void;
}

function normalizeRecentCommunities(value: unknown): ForumCommunityId[] {
  if (!Array.isArray(value)) return [...defaultRecentCommunityIds];
  const ids: ForumCommunityId[] = [];
  for (const item of value) {
    if (isForumCommunityId(item) && !ids.includes(item)) ids.push(item);
    if (ids.length >= RECENT_COMMUNITIES_LIMIT) break;
  }
  return ids;
}

export const useRecentCommunitiesStore = create<RecentCommunitiesState>()(
  persist(
    (set) => ({
      communityIds: [...defaultRecentCommunityIds],
      visitCommunity(communityId) {
        set((state) => ({
          communityIds: normalizeRecentCommunities([
            communityId,
            ...state.communityIds.filter((id) => id !== communityId),
          ]),
        }));
      },
    }),
    {
      name: RECENT_COMMUNITIES_KEY,
      partialize: (state) => ({ communityIds: state.communityIds }),
      merge: (persistedState, currentState) => {
        const communityIds =
          persistedState !== null &&
          typeof persistedState === 'object' &&
          'communityIds' in persistedState
            ? normalizeRecentCommunities(persistedState.communityIds)
            : currentState.communityIds;
        return { ...currentState, communityIds };
      },
    },
  ),
);
