import { forumCommunityCategories } from '../data/communities';
import type {
  ForumCommunity,
  ForumCommunityCategory,
  ForumCommunitySearchResult,
} from '../types/forum-community';

function normalizeSearchText(value: string): string {
  return value.normalize('NFKC').trim().toLowerCase();
}

export function searchForumCommunityCategories(query: string): ForumCommunityCategory[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [...forumCommunityCategories];
  return forumCommunityCategories.filter((category) => {
    const searchText = [category.name, category.group, ...(category.keywords ?? [])]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase();
    return searchText.includes(normalizedQuery);
  });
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
