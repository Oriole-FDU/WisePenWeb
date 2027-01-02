import type { ForumCommunityId } from './forum-community';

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
  contentMarkdown: string;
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
