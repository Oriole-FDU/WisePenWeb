import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { initialCommunities } from '../data/communities';
import {
  createForumCommunityUid,
  normalizeForumCommunityTags,
  validateForumCommunityDraft,
} from '../lib/forum-community';
import {
  canEditForumCommunity,
  canModerateForumCommunity,
  getForumCommunityRole,
} from '../lib/forum-community-permissions';
import type {
  CreateForumCommunityResult,
  ForumCommunity,
  ForumCommunityDraft,
  ForumCommunityId,
  ForumCommunityRule,
  ForumCommunityStatus,
  ForumCommunityUpdate,
} from '../types/forum-community';
import {
  normalizeJoinedIds,
  normalizeStoredCommunity,
  readInitialJoinedIds,
} from './forum-community-storage';

const FORUM_COMMUNITIES_STORE_KEY = 'wisepen:forum:communities';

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

export const useForumCommunityStore = create<ForumCommunityStore>()(
  persist(
    (set, get) => ({
      communities: [...initialCommunities],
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
        if (!community || !canEditForumCommunity(community, actorUid)) return false;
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
        if (!community || !canEditForumCommunity(community, actorUid)) return false;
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
        const mergedSeeds = initialCommunities.map(
          (seed) => storedCommunities.find((community) => community.id === seed.id) ?? seed
        );
        const customCommunities = storedCommunities.filter(
          (community) => !initialCommunities.some((seed) => seed.id === community.id)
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
    initialCommunities[0]
  );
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
