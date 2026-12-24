import { type PostAttachment, parsePostAttachments } from './forum-attachments';
import {
  type ForumCommunityId,
  findForumCommunityByName,
  forumCommunityIds,
} from './forum-community';

export type { PostAttachment } from './forum-attachments';

const POST_DRAFTS_KEY = 'wisepen:forum:post-drafts';

export interface PostDraft {
  id: string;
  title: string;
  communityId: ForumCommunityId;
  contentMarkdown: string;
  attachments: PostAttachment[];
  updatedAt: string;
}

interface StoredPostDraft {
  id: string;
  title: string;
  contentMarkdown: string;
  communityId?: unknown;
  forum?: unknown;
  attachments?: unknown;
  updatedAt: string;
}

function isStoredPostDraft(value: unknown): value is StoredPostDraft {
  return (
    value !== null &&
    typeof value === 'object' &&
    'id' in value &&
    typeof value.id === 'string' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'contentMarkdown' in value &&
    typeof value.contentMarkdown === 'string' &&
    'updatedAt' in value &&
    typeof value.updatedAt === 'string'
  );
}

function resolveCommunityId(value: unknown): ForumCommunityId {
  if (typeof value === 'string') {
    if (forumCommunityIds.includes(value as ForumCommunityId)) {
      return value as ForumCommunityId;
    }
    const legacyCommunity = findForumCommunityByName(value);
    if (legacyCommunity) return legacyCommunity.id;
  }
  return forumCommunityIds[0];
}

export function readPostDrafts(): PostDraft[] {
  try {
    const raw = window.localStorage.getItem(POST_DRAFTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isStoredPostDraft)
      .map((draft) => ({
        id: draft.id,
        title: draft.title,
        communityId: resolveCommunityId(draft.communityId ?? draft.forum),
        contentMarkdown: draft.contentMarkdown,
        updatedAt: draft.updatedAt,
        attachments: parsePostAttachments(draft.attachments),
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writePostDrafts(drafts: PostDraft[]) {
  try {
    window.localStorage.setItem(POST_DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // 本地存储不可用时仅保留当前表单内容。
  }
}

export function savePostDraft(draft: PostDraft): PostDraft[] {
  const storedDraft: PostDraft = {
    ...draft,
    attachments: parsePostAttachments(draft.attachments),
  };
  const next = [
    storedDraft,
    ...readPostDrafts().filter((item) => item.id !== storedDraft.id),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  writePostDrafts(next);
  return next;
}

export function deletePostDraft(draftId: string): PostDraft[] {
  const next = readPostDrafts().filter((draft) => draft.id !== draftId);
  writePostDrafts(next);
  return next;
}

export function formatDraftTime(updatedAt: string): string {
  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function draftPreview(markdown: string): string {
  return markdown
    .replace(/[#>*_`~()[\]!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}
