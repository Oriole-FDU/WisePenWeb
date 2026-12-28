import { forumCommunityCategories } from '../data/communities';
import type {
  ForumCommunity,
  ForumCommunityCategory,
  ForumCommunityCategoryId,
  ForumCommunityDraft,
  ForumCommunityFieldErrors,
  ForumCommunityId,
} from '../types/forum-community';

export function isForumCommunityCategoryId(value: string): value is ForumCommunityCategoryId {
  return findForumCommunityCategory(value) !== undefined;
}

export function getForumCommunityCategory(
  categoryId: ForumCommunityCategoryId
): ForumCommunityCategory {
  return findForumCommunityCategory(categoryId) ?? forumCommunityCategories[0];
}

export function findForumCommunityCategory(
  categoryId: ForumCommunityCategoryId
): ForumCommunityCategory | undefined {
  return forumCommunityCategories.find((category) => category.id === categoryId);
}

export function normalizeForumCommunityTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const value of tags) {
    const tag = value.trim().replace(/^#/, '');
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    normalized.push(tag);
    if (normalized.length >= 4) break;
  }
  return normalized;
}

export function validateForumCommunityDraft(draft: ForumCommunityDraft): ForumCommunityFieldErrors {
  const errors: ForumCommunityFieldErrors = {};
  const name = draft.name.trim();
  const description = draft.description.trim();

  if (name.length < 2 || name.length > 24) {
    errors.name = '社区名称需为 2–24 个字符';
  }

  if (!isForumCommunityCategoryId(draft.categoryId)) {
    errors.categoryId = '请选择社区分类';
  }

  if (description.length < 4 || description.length > 120) {
    errors.description = '简介需为 4–120 个字符';
  }

  const tags = normalizeForumCommunityTags(draft.tags);
  if (tags.some((tag) => tag.length > 12)) {
    errors.tags = '每个标签最多 12 个字符';
  }

  return errors;
}

export function createForumCommunityUid(communities: readonly ForumCommunity[]): ForumCommunityId {
  const existingIds = new Set(communities.map((community) => community.id));
  let uid = '';
  do {
    const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
        : Math.random().toString(36).slice(2, 12);
    uid = `c_${randomPart}`;
  } while (existingIds.has(uid));
  return uid;
}

export function formatCommunityActivity(lastActiveAt: string): string {
  const date = new Date(lastActiveAt);
  if (Number.isNaN(date.getTime())) return '未知';
  const elapsed = Date.now() - date.getTime();
  if (elapsed < 60_000) return '刚刚';
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(date);
}
