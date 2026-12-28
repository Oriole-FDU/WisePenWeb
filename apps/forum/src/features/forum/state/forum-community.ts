import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  defaultJoinedCommunities,
  forumCommunityCategories,
  forumCommunityIds,
  forumCommunityTagSuggestions,
  seedCommunityData,
  seedMemberUids,
  seedOwnerUids,
} from '../data/communities';
import type {
  CreateForumCommunityResult,
  ForumCommunity,
  ForumCommunityCategory,
  ForumCommunityCategoryId,
  ForumCommunityDraft,
  ForumCommunityFieldErrors,
  ForumCommunityId,
  ForumCommunityRole,
  ForumCommunityRule,
  ForumCommunitySearchResult,
  ForumCommunityStatus,
  ForumCommunityUpdate,
} from '../types/forum-community';

export {
  defaultJoinedCommunities,
  forumCommunityCategories,
  forumCommunityIds,
  forumCommunityTagSuggestions,
};
export type {
  CreateForumCommunityResult,
  ForumCommunity,
  ForumCommunityCategory,
  ForumCommunityCategoryId,
  ForumCommunityDraft,
  ForumCommunityFieldErrors,
  ForumCommunityId,
  ForumCommunityRole,
  ForumCommunityRule,
  ForumCommunitySearchResult,
  ForumCommunityStatus,
  ForumCommunityUpdate,
} from '../types/forum-community';

const JOINED_COMMUNITIES_KEY = 'wisepen:forum:joined-communities';
const FORUM_COMMUNITIES_STORE_KEY = 'wisepen:forum:communities';

export const forumCommunityCategoryIds = forumCommunityCategories.map((category) => category.id);

function createSeedCommunities(): ForumCommunity[] {
  return seedCommunityData.map((community, index) => {
    const ownerUid =
      community.ownerUid ??
      (community.id === 'frontend' ? 'local-user' : seedOwnerUids[index % seedOwnerUids.length]);
    const memberUids = [
      ownerUid,
      ...seedMemberUids.filter(
        (uid, memberIndex) => uid !== ownerUid && (index + memberIndex) % 3 === 0
      ),
    ];
    return {
      ...community,
      rules: community.rules.map((text, ruleIndex) => ({
        id: `${community.id}-rule-${ruleIndex + 1}`,
        text,
      })),
      ownerUid,
      moderatorUids: [],
      memberUids: [...new Set(memberUids)],
      status: 'active',
      createdAt: new Date(Date.UTC(2025, 9, 1 + index)).toISOString(),
      lastActiveAt: new Date(Date.now() - (index + 1) * 37 * 60 * 1000).toISOString(),
    };
  });
}

export const forumCommunities: readonly ForumCommunity[] = createSeedCommunities();

interface ForumCommunityStore {
  communities: ForumCommunity[];
  joinedIds: ForumCommunityId[];
  createCommunity: (input: ForumCommunityDraft, ownerUid: string) => CreateForumCommunityResult;
  updateCommunity: (
    communityId: ForumCommunityId,
    actorUid: string,
    update: ForumCommunityUpdate
  ) => boolean;
  updateCommunityRules: (
    communityId: ForumCommunityId,
    actorUid: string,
    rules: readonly ForumCommunityRule[]
  ) => boolean;
  setCommunityStatus: (
    communityId: ForumCommunityId,
    actorUid: string,
    status: ForumCommunityStatus
  ) => boolean;
  transferOwnership: (
    communityId: ForumCommunityId,
    actorUid: string,
    newOwnerUid: string
  ) => boolean;
  setJoined: (communityId: ForumCommunityId, joined: boolean, viewerId: string) => void;
  touchCommunity: (communityId: ForumCommunityId) => void;
}

export function isForumCommunityCategoryId(value: string): value is ForumCommunityCategoryId {
  return forumCommunityCategoryIds.includes(value as ForumCommunityCategoryId);
}

export function getForumCommunityCategory(
  categoryId: ForumCommunityCategoryId
): ForumCommunityCategory {
  return (
    forumCommunityCategories.find((category) => category.id === categoryId) ??
    forumCommunityCategories[0]
  );
}

export function findForumCommunityCategory(
  categoryId: ForumCommunityCategoryId
): ForumCommunityCategory | undefined {
  return forumCommunityCategories.find((category) => category.id === categoryId);
}

export function searchForumCommunityCategories(query: string): ForumCommunityCategory[] {
  const normalizedQuery = query.normalize('NFKC').trim().toLowerCase();
  if (!normalizedQuery) return [...forumCommunityCategories];
  return forumCommunityCategories.filter((category) => {
    const searchText = [category.name, category.group, ...(category.keywords ?? [])]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase();
    return searchText.includes(normalizedQuery);
  });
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
  } else if (tags.length > 4) {
    errors.tags = '最多添加 4 个标签';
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

function normalizeSearchText(value: string): string {
  return value.normalize('NFKC').trim().toLowerCase();
}

function scoreCommunityQuery(
  community: ForumCommunity,
  normalizedQuery: string,
  tokens: readonly string[]
): number {
  const name = normalizeSearchText(community.name);
  const slug = normalizeSearchText(community.slug);
  const description = normalizeSearchText(community.description);
  const tags = community.tags.map(normalizeSearchText);

  if (name === normalizedQuery || slug === normalizedQuery) return 1200;
  if (name.startsWith(normalizedQuery) || slug.startsWith(normalizedQuery)) return 900;
  if (name.includes(normalizedQuery) || slug.includes(normalizedQuery)) return 720;
  if (tags.includes(normalizedQuery)) return 560;
  if (tags.some((tag) => tag.startsWith(normalizedQuery))) return 440;
  if (tags.some((tag) => tag.includes(normalizedQuery))) return 360;
  if (description.includes(normalizedQuery)) return 240;

  if (tokens.length < 2) return 0;
  let score = 0;
  for (const token of tokens) {
    if (name === token || slug === token) score += 180;
    else if (name.startsWith(token) || slug.startsWith(token)) score += 130;
    else if (name.includes(token) || slug.includes(token)) score += 100;
    else if (tags.some((tag) => tag.includes(token))) score += 70;
    else if (description.includes(token)) score += 40;
    else return 0;
  }
  return score;
}

export function searchForumCommunities(
  communities: readonly ForumCommunity[],
  rawQuery: string
): ForumCommunitySearchResult[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return [];
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return communities
    .filter((community) => community.status === 'active')
    .map((community) => ({
      community,
      score: scoreCommunityQuery(community, normalizedQuery, tokens),
    }))
    .filter((result) => result.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(Boolean(b.community.featured)) - Number(Boolean(a.community.featured)) ||
        b.community.memberCount - a.community.memberCount ||
        a.community.name.localeCompare(b.community.name, 'zh-CN')
    );
}

function normalizeStoredCommunity(value: unknown): ForumCommunity | undefined {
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

function readInitialJoinedIds(): ForumCommunityId[] {
  if (typeof window === 'undefined') return [...defaultJoinedCommunities];
  try {
    const raw = window.localStorage.getItem(JOINED_COMMUNITIES_KEY);
    if (!raw) return [...defaultJoinedCommunities];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...defaultJoinedCommunities];
    const saved = new Set<ForumCommunityId>();
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      if (forumCommunities.some((community) => community.id === item)) {
        saved.add(item);
        continue;
      }
      const legacyCommunity = findForumCommunityByName(item);
      if (legacyCommunity) saved.add(legacyCommunity.id);
    }
    return [...saved];
  } catch {
    return [...defaultJoinedCommunities];
  }
}

function normalizeJoinedIds(value: unknown): ForumCommunityId[] {
  if (!Array.isArray(value)) return [...defaultJoinedCommunities];
  return [...new Set(value.filter((item): item is string => typeof item === 'string'))];
}

export const useForumCommunityStore = create<ForumCommunityStore>()(
  persist(
    (set, get) => ({
      communities: [...forumCommunities],
      joinedIds: readInitialJoinedIds(),
      createCommunity(input, ownerUid) {
        const draft: ForumCommunityDraft = {
          name: input.name.trim(),
          description: input.description.trim(),
          categoryId: input.categoryId,
          tags: normalizeForumCommunityTags(input.tags),
        };
        const errors = validateForumCommunityDraft(draft);
        if (Object.keys(errors).length > 0) return { ok: false, errors };

        const now = new Date().toISOString();
        const owner = ownerUid || 'local-user';
        const uid = createForumCommunityUid(get().communities);
        const community: ForumCommunity = {
          id: uid,
          slug: uid,
          name: draft.name,
          description: draft.description,
          categoryId: draft.categoryId,
          memberCount: 1,
          tags: draft.tags,
          rules: [],
          ownerUid: owner,
          moderatorUids: [],
          memberUids: [owner],
          status: 'active',
          createdAt: now,
          lastActiveAt: now,
        };
        set((state) => ({
          communities: [community, ...state.communities],
          joinedIds: state.joinedIds.includes(community.id)
            ? state.joinedIds
            : [...state.joinedIds, community.id],
        }));
        return { ok: true, community };
      },
      updateCommunity(communityId, actorUid, update) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        if (!community || community.ownerUid !== actorUid) return false;
        const nextName = update.name?.trim() ?? community.name;
        const nextDescription = update.description?.trim() ?? community.description;
        const nextCategoryId = update.categoryId ?? community.categoryId;
        const nextTags = update.tags ? normalizeForumCommunityTags(update.tags) : community.tags;
        if (nextName.length < 2 || nextName.length > 24) return false;
        if (nextDescription.length < 4 || nextDescription.length > 120) return false;
        const next: ForumCommunity = {
          ...community,
          name: nextName,
          description: nextDescription,
          categoryId: nextCategoryId,
          tags: nextTags,
          avatarUrl: update.avatarUrl,
          lastActiveAt: new Date().toISOString(),
        };
        set({
          communities: state.communities.map((item) => (item.id === communityId ? next : item)),
        });
        return true;
      },
      updateCommunityRules(communityId, actorUid, rules) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        if (!community || !canModerateForumCommunity(community, actorUid)) return false;
        const cleanedRules = rules
          .map((rule, index) => ({
            id: rule.id || `${communityId}-rule-${index + 1}`,
            text: rule.text.trim(),
          }))
          .filter((rule) => rule.text.length > 0)
          .slice(0, 12);
        if (cleanedRules.some((rule) => rule.text.length > 160)) return false;
        set({
          communities: state.communities.map((item) =>
            item.id === communityId
              ? { ...item, rules: cleanedRules, lastActiveAt: new Date().toISOString() }
              : item
          ),
        });
        return true;
      },
      setCommunityStatus(communityId, actorUid, status) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        if (!community || community.ownerUid !== actorUid) return false;
        set({
          communities: state.communities.map((item) =>
            item.id === communityId
              ? { ...item, status, lastActiveAt: new Date().toISOString() }
              : item
          ),
        });
        return true;
      },
      transferOwnership(communityId, actorUid, newOwnerUid) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        const nextOwner = newOwnerUid.trim();
        if (
          !community ||
          community.ownerUid !== actorUid ||
          !nextOwner ||
          nextOwner === community.ownerUid ||
          !community.memberUids.includes(nextOwner)
        ) {
          return false;
        }
        set({
          communities: state.communities.map((item) =>
            item.id === communityId
              ? {
                  ...item,
                  ownerUid: nextOwner,
                  moderatorUids: item.moderatorUids.filter((uid) => uid !== nextOwner),
                  memberUids: item.memberUids.includes(actorUid)
                    ? item.memberUids
                    : [...item.memberUids, actorUid],
                  lastActiveAt: new Date().toISOString(),
                }
              : item
          ),
          joinedIds: state.joinedIds.includes(communityId)
            ? state.joinedIds
            : [...state.joinedIds, communityId],
        });
        return true;
      },
      setJoined(communityId, joined, viewerId) {
        set((state) => {
          const community = state.communities.find((item) => item.id === communityId);
          if (!community || community.status === 'archived') return state;
          const role = getForumCommunityRole(community, viewerId);
          const isInJoinedIds = state.joinedIds.includes(communityId);
          if (joined) {
            if (role || isInJoinedIds) return state;
            const alreadyKnownMember = community.memberUids.includes(viewerId);
            return {
              joinedIds: [...state.joinedIds, communityId],
              communities: state.communities.map((item) =>
                item.id === communityId
                  ? {
                      ...item,
                      memberCount: alreadyKnownMember ? item.memberCount : item.memberCount + 1,
                      memberUids: alreadyKnownMember
                        ? item.memberUids
                        : [...item.memberUids, viewerId],
                    }
                  : item
              ),
            };
          }
          if (role === 'owner') return state;
          if (!role && !isInJoinedIds) return state;
          return {
            joinedIds: state.joinedIds.filter((id) => id !== communityId),
            communities: state.communities.map((item) =>
              item.id === communityId
                ? {
                    ...item,
                    memberCount: Math.max(1, item.memberCount - 1),
                    memberUids: item.memberUids.filter((uid) => uid !== viewerId),
                    moderatorUids: item.moderatorUids.filter((uid) => uid !== viewerId),
                  }
                : item
            ),
          };
        });
      },
      touchCommunity(communityId) {
        set((state) => ({
          communities: state.communities.map((community) =>
            community.id === communityId
              ? { ...community, lastActiveAt: new Date().toISOString() }
              : community
          ),
        }));
      },
    }),
    {
      name: FORUM_COMMUNITIES_STORE_KEY,
      partialize: (state) => ({
        communities: state.communities,
        joinedIds: state.joinedIds,
      }),
      merge: (persistedState, currentState) => {
        if (persistedState === null || typeof persistedState !== 'object') return currentState;
        const storedCommunities =
          'communities' in persistedState && Array.isArray(persistedState.communities)
            ? persistedState.communities
                .map(normalizeStoredCommunity)
                .filter((community): community is ForumCommunity => Boolean(community))
            : [];
        const mergedSeeds = forumCommunities.map(
          (seed) => storedCommunities.find((community) => community.id === seed.id) ?? seed
        );
        const customCommunities = storedCommunities.filter(
          (community) => !forumCommunities.some((seed) => seed.id === community.id)
        );
        const mergedCommunities = [...customCommunities, ...mergedSeeds];
        const knownIds = new Set(mergedCommunities.map((community) => community.id));
        const joinedIds =
          'joinedIds' in persistedState
            ? normalizeJoinedIds(persistedState.joinedIds)
            : currentState.joinedIds;
        return {
          ...currentState,
          communities: mergedCommunities,
          joinedIds: joinedIds.filter((id) => knownIds.has(id)),
        };
      },
    }
  )
);

export function isForumCommunityId(value: unknown): value is ForumCommunityId {
  if (typeof value !== 'string') return false;
  return useForumCommunityStore.getState().communities.some((community) => community.id === value);
}

export function getForumCommunityById(id: ForumCommunityId): ForumCommunity {
  const communities = useForumCommunityStore.getState().communities;
  return (
    communities.find((community) => community.id === id) ??
    communities.find((community) => community.slug === id) ??
    communities[0] ??
    forumCommunities[0]
  );
}

export function findForumCommunityBySlug(slug: string): ForumCommunity | undefined {
  return useForumCommunityStore.getState().communities.find((community) => community.slug === slug);
}

export function findForumCommunityByName(name: string): ForumCommunity | undefined {
  return useForumCommunityStore.getState().communities.find((community) => community.name === name);
}

export function useForumCommunities(): ForumCommunity[] {
  return useForumCommunityStore((state) => state.communities);
}

export function useForumJoinedIds(): string[] {
  return useForumCommunityStore((state) => state.joinedIds);
}

export function getForumCommunityRole(
  community: ForumCommunity,
  viewerId: string
): ForumCommunityRole | null {
  if (!viewerId) return null;
  if (community.ownerUid === viewerId) return 'owner';
  if (community.moderatorUids.includes(viewerId)) return 'moderator';
  return null;
}

export function isForumCommunityJoined(
  community: ForumCommunity,
  joinedIds: readonly string[],
  viewerId: string
): boolean {
  return getForumCommunityRole(community, viewerId) !== null || joinedIds.includes(community.id);
}

export function canModerateForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.status === 'active' && getForumCommunityRole(community, viewerId) !== null;
}

export function canEditForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.ownerUid === viewerId;
}

export function canTransferForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.status === 'active' && community.ownerUid === viewerId;
}

export function canArchiveForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.status === 'active' && community.ownerUid === viewerId;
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

export function readJoinedCommunities(): ForumCommunityId[] {
  return useForumCommunityStore.getState().joinedIds;
}

export function writeJoinedCommunities(communities: readonly ForumCommunityId[]) {
  useForumCommunityStore.setState({ joinedIds: [...new Set(communities)] });
}
