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

export type PostAttachmentKind = 'image' | 'file';

export interface PostAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  kind: PostAttachmentKind;
}

export interface LocalForumPost {
  id: string;
  title: string;
  communityId: ForumCommunityId;
  contentMarkdown: string;
  attachments: PostAttachment[];
  createdAt: string;
  authorUid?: string;
}

export interface PostDraft {
  id: string;
  title: string;
  communityId: ForumCommunityId;
  contentMarkdown: string;
  attachments: PostAttachment[];
  updatedAt: string;
}
