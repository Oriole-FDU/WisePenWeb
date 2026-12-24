const POST_DRAFTS_KEY = 'wisepen:forum:post-drafts';

export const FORUMS = ['前端开发', '设计交流', '作品分享', '校园生活'];

export interface PostDraft {
  id: string;
  title: string;
  forum: string;
  contentMarkdown: string;
  updatedAt: string;
}

function isPostDraft(value: unknown): value is PostDraft {
  return (
    value !== null &&
    typeof value === 'object' &&
    'id' in value &&
    typeof value.id === 'string' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'forum' in value &&
    typeof value.forum === 'string' &&
    'contentMarkdown' in value &&
    typeof value.contentMarkdown === 'string' &&
    'updatedAt' in value &&
    typeof value.updatedAt === 'string'
  );
}

export function readPostDrafts(): PostDraft[] {
  try {
    const raw = window.localStorage.getItem(POST_DRAFTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isPostDraft)
      .map((draft) => ({
        ...draft,
        forum: FORUMS.includes(draft.forum) ? draft.forum : FORUMS[0],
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
  const next = [draft, ...readPostDrafts().filter((item) => item.id !== draft.id)].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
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
