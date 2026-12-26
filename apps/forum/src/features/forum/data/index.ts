import type { ForumComment } from '../types/forum-comment';
import type {
  ForumCommunityCategory,
  ForumCommunityId,
  ForumCommunitySeed,
} from '../types/forum-community';
import type { ForumPost } from '../types/forum-post';
import type { ForumPoster } from '../types/forum-poster';
import commentsJson from './comments.json';
import communitiesJson from './communities.json';
import postersJson from './posters.json';
import postsJson from './posts.json';

// JSON 已随构建固化，这里只在 mock 数据边界收窄到业务类型。
function mockData<T>(value: unknown): T {
  return value as T;
}

export const forumCommunityCategories = mockData<readonly ForumCommunityCategory[]>(
  communitiesJson.categories
);
export const forumCommunityTagSuggestions = mockData<readonly string[]>(
  communitiesJson.tagSuggestions
);
export const seedOwnerUids = mockData<readonly string[]>(communitiesJson.seedOwners);
export const seedMemberUids = mockData<readonly string[]>(communitiesJson.seedMembers);
export const seedCommunityData = mockData<readonly ForumCommunitySeed[]>(
  communitiesJson.seedCommunities
);
export const forumCommunityIds = seedCommunityData.map((community) => community.id);
export const defaultJoinedCommunities = mockData<readonly ForumCommunityId[]>(
  communitiesJson.defaultJoinedCommunityIds
);
export const preferredRecommendationIds = mockData<readonly ForumCommunityId[]>(
  communitiesJson.preferredRecommendationIds
);
export const defaultRecentCommunityIds = mockData<readonly ForumCommunityId[]>(
  communitiesJson.recentCommunityIds
);

export const forumFeedPosts = mockData<ForumPost[]>(postsJson.posts);
export const defaultFavoritePostIds = mockData<readonly string[]>(postsJson.favoritePostIds);
export const forumCommentsByPost = mockData<Record<string, ForumComment[]>>(commentsJson);
export const forumPosters = mockData<readonly ForumPoster[]>(postersJson);
