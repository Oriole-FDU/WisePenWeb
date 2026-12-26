import type { ForumCommunityId } from './forum-community';

export type ForumPostContent =
  | {
      kind: 'text';
      excerpt: string;
    }
  | {
      kind: 'image';
      alt: string;
    }
  | {
      kind: 'video';
      alt: string;
      duration: string;
    };

export interface ForumPostStats {
  likes: number;
  comments: number;
}

export interface ForumPost {
  id: string;
  authorUid: string;
  communityId: ForumCommunityId;
  publishedAt: string;
  title: string;
  content: ForumPostContent;
  stats: ForumPostStats;
}
