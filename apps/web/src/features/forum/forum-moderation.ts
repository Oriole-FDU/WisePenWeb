import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const POST_MODERATION_KEY = 'wisepen:forum:post-moderation';

export interface ForumPostModeration {
  pinned?: boolean;
  locked?: boolean;
  removed?: boolean;
}

interface PostModerationStore {
  entries: Record<string, ForumPostModeration>;
  setPinned: (postId: string, pinned: boolean) => void;
  setLocked: (postId: string, locked: boolean) => void;
  setRemoved: (postId: string, removed: boolean) => void;
}

export const useForumPostModerationStore = create<PostModerationStore>()(
  persist(
    (set) => ({
      entries: {},
      setPinned(postId, pinned) {
        set((state) => ({
          entries: { ...state.entries, [postId]: { ...state.entries[postId], pinned } },
        }));
      },
      setLocked(postId, locked) {
        set((state) => ({
          entries: { ...state.entries, [postId]: { ...state.entries[postId], locked } },
        }));
      },
      setRemoved(postId, removed) {
        set((state) => ({
          entries: { ...state.entries, [postId]: { ...state.entries[postId], removed } },
        }));
      },
    }),
    { name: POST_MODERATION_KEY },
  ),
);

export function getPostModeration(
  entries: Record<string, ForumPostModeration>,
  postId: string,
): ForumPostModeration {
  return entries[postId] ?? {};
}
