import { defaultJoinedCommunities, initialCommunities } from '../data/communities';
import { isForumCommunityCategoryId } from '../lib/forum-community';
import type {
  ForumCommunity,
  ForumCommunityId,
  ForumCommunityRule,
} from '../types/forum-community';

const JOINED_COMMUNITIES_KEY = 'wisepen:forum:joined-communities';

export function normalizeStoredCommunity(value: unknown): ForumCommunity | undefined {
  if (value === null || typeof value !== 'object') return undefined;
  if (
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !('slug' in value) ||
    typeof value.slug !== 'string' ||
    !('name' in value) ||
    typeof value.name !== 'string' ||
    !('description' in value) ||
    typeof value.description !== 'string' ||
    !('categoryId' in value) ||
    typeof value.categoryId !== 'string' ||
    !isForumCommunityCategoryId(value.categoryId) ||
    !('memberCount' in value) ||
    typeof value.memberCount !== 'number'
  ) {
    return undefined;
  }

  const rawTags = 'tags' in value && Array.isArray(value.tags) ? value.tags : [];
  const rawRules = 'rules' in value && Array.isArray(value.rules) ? value.rules : [];
  const rawModerators =
    'moderatorUids' in value && Array.isArray(value.moderatorUids)
      ? value.moderatorUids.filter((uid): uid is string => typeof uid === 'string')
      : [];
  const rawMembers =
    'memberUids' in value && Array.isArray(value.memberUids)
      ? value.memberUids.filter((uid): uid is string => typeof uid === 'string')
      : [];
  const ownerUid =
    'ownerUid' in value && typeof value.ownerUid === 'string' && value.ownerUid
      ? value.ownerUid
      : 'local-user';
  const now = new Date().toISOString();

  return {
    id: value.id,
    slug: value.slug,
    name: value.name,
    description: value.description,
    categoryId: value.categoryId,
    featured: 'featured' in value && value.featured === true,
    memberCount: Math.max(1, value.memberCount),
    tags: rawTags.filter((tag): tag is string => typeof tag === 'string').slice(0, 4),
    rules: rawRules
      .map((rule, index): ForumCommunityRule | undefined => {
        if (typeof rule === 'string') {
          return { id: `${value.id}-rule-${index + 1}`, text: rule };
        }
        if (
          rule !== null &&
          typeof rule === 'object' &&
          'id' in rule &&
          typeof rule.id === 'string' &&
          'text' in rule &&
          typeof rule.text === 'string'
        ) {
          return { id: rule.id, text: rule.text };
        }
        return undefined;
      })
      .filter((rule): rule is ForumCommunityRule => Boolean(rule)),
    ownerUid,
    moderatorUids: rawModerators,
    memberUids: rawMembers.length > 0 ? rawMembers : [ownerUid],
    status: 'status' in value && value.status === 'archived' ? 'archived' : 'active',
    avatarUrl:
      'avatarUrl' in value && typeof value.avatarUrl === 'string' ? value.avatarUrl : undefined,
    createdAt: 'createdAt' in value && typeof value.createdAt === 'string' ? value.createdAt : now,
    lastActiveAt:
      'lastActiveAt' in value && typeof value.lastActiveAt === 'string' ? value.lastActiveAt : now,
  };
}

export function normalizeJoinedIds(value: unknown): ForumCommunityId[] {
  if (!Array.isArray(value)) return [...defaultJoinedCommunities];
  return [...new Set(value.filter((item): item is string => typeof item === 'string'))];
}

export function readInitialJoinedIds(): ForumCommunityId[] {
  if (typeof window === 'undefined') return [...defaultJoinedCommunities];
  try {
    const raw = window.localStorage.getItem(JOINED_COMMUNITIES_KEY);
    if (!raw) return [...defaultJoinedCommunities];
    const parsed: unknown = JSON.parse(raw);
    const saved = new Set<ForumCommunityId>();
    for (const item of normalizeJoinedIds(parsed)) {
      const community = initialCommunities.find(
        (entry) => entry.id === item || entry.name === item
      );
      if (community) saved.add(community.id);
    }
    return [...saved];
  } catch {
    return [...defaultJoinedCommunities];
  }
}
