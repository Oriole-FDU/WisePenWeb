export type ForumCommunityCategoryId = string;

export interface ForumCommunityCategory {
  id: ForumCommunityCategoryId;
  name: string;
  group: string;
  keywords?: readonly string[];
}

export type ForumCommunityId = string;
export type ForumCommunityRole = 'owner' | 'moderator';
export type ForumCommunityStatus = 'active' | 'archived';

export interface ForumCommunityRule {
  id: string;
  text: string;
}

export interface ForumCommunity {
  id: ForumCommunityId;
  slug: string;
  name: string;
  description: string;
  categoryId: ForumCommunityCategoryId;
  featured?: boolean;
  memberCount: number;
  tags: readonly string[];
  rules: readonly ForumCommunityRule[];
  ownerUid: string;
  moderatorUids: readonly string[];
  memberUids: readonly string[];
  status: ForumCommunityStatus;
  avatarUrl?: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface ForumCommunitySeed {
  id: string;
  slug: string;
  ownerUid?: string;
  name: string;
  description: string;
  categoryId: ForumCommunityCategoryId;
  featured?: boolean;
  memberCount: number;
  tags: readonly string[];
  rules: readonly string[];
}

export interface ForumCommunityDraft {
  name: string;
  description: string;
  categoryId: ForumCommunityCategoryId;
  tags: readonly string[];
}

export interface ForumCommunityFieldErrors {
  name?: string;
  categoryId?: string;
  description?: string;
  tags?: string;
}

export interface ForumCommunitySearchResult {
  community: ForumCommunity;
  score: number;
}

export type CreateForumCommunityResult =
  { ok: true; community: ForumCommunity } | { ok: false; errors: ForumCommunityFieldErrors };

export type ForumCommunityUpdate = Partial<
  Pick<ForumCommunity, 'name' | 'description' | 'categoryId' | 'tags' | 'avatarUrl'>
>;
