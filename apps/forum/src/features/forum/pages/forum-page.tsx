import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import * as React from 'react';

import { ForumCommunityRecommendations } from '../components/community/forum-community-recommendations';
import { ForumPostItem } from '../components/content/forum-post-item';
import { ForumPosterGallery } from '../components/content/forum-poster-gallery';
import { ForumColumn } from '../components/layout/forum-column';
import { preferredRecommendationIds } from '../data/communities';
import { isForumCommunityJoined } from '../lib/forum-community-permissions';
import { forumPostPath } from '../lib/forum-routes';
import { useForumCommunities, useForumJoinedIds } from '../state/forum-community';
import { readForumFeedPosts } from '../state/forum-feed';
import { useForumViewerId } from '../state/forum-viewer';
import type { ForumCommunity } from '../types/forum-community';
import type { ForumPost } from '../types/forum-post';

type FeedTab = 'explore' | 'following';
type FeedSort = 'time' | 'hot';

interface PostFeedProps {
  ariaLabel: string;
  emptyText: string;
  posts: readonly ForumPost[];
}

const PostFeed: React.FC<PostFeedProps> = ({ ariaLabel, emptyText, posts }) => {
  if (posts.length === 0) {
    return <p className="m-0 px-4 py-16 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <section aria-label={ariaLabel} className="divide-y divide-border">
      {posts.map((post) => (
        <ForumPostItem key={post.id} post={post} href={forumPostPath(post.id)} />
      ))}
    </section>
  );
};

function sortPosts(posts: readonly ForumPost[], sort: FeedSort): readonly ForumPost[] {
  if (sort === 'time') return posts;
  return [...posts].sort(
    (a, b) => b.stats.likes - a.stats.likes || b.stats.comments - a.stats.comments
  );
}

function getRecommendationCandidates(
  communities: readonly ForumCommunity[],
  joinedCommunities: ReadonlySet<string>
): readonly ForumCommunity[] {
  const activeCommunities = communities.filter((community) => community.status === 'active');
  const preferred = preferredRecommendationIds
    .map((id) => activeCommunities.find((community) => community.id === id))
    .filter((community): community is ForumCommunity => Boolean(community));
  const remaining = activeCommunities.filter(
    (community) => !preferredRecommendationIds.includes(community.id)
  );
  const candidates = [...preferred, ...remaining];

  return [
    ...candidates.filter((community) => !joinedCommunities.has(community.id)),
    ...candidates.filter((community) => joinedCommunities.has(community.id)),
  ];
}

function pickRecommendedCommunities(
  candidates: readonly ForumCommunity[],
  page: number
): readonly ForumCommunity[] {
  if (candidates.length <= 4) return candidates;
  const startIndex = (page * 4) % candidates.length;
  return Array.from(
    { length: 4 },
    (_, offset) => candidates[(startIndex + offset) % candidates.length]
  ).filter((community): community is ForumCommunity => Boolean(community));
}

export const ForumPage: React.FC = () => {
  const [feedTab, setFeedTab] = React.useState<FeedTab>('explore');
  const [sortMode, setSortMode] = React.useState<FeedSort>('time');
  const [recommendationPage, setRecommendationPage] = React.useState(0);
  const communities = useForumCommunities();
  const joinedIds = useForumJoinedIds();
  const viewerId = useForumViewerId();
  const joinedCommunities = new Set(
    communities
      .filter((community) => isForumCommunityJoined(community, joinedIds, viewerId))
      .map((community) => community.id)
  );
  const feedPosts = readForumFeedPosts();
  const explorePosts = sortPosts(feedPosts, sortMode);
  const followingPosts = sortPosts(
    feedPosts.filter((post) => joinedCommunities.has(post.communityId)),
    sortMode
  );
  const recommendationCandidates = getRecommendationCandidates(communities, joinedCommunities);
  const recommendedCommunities = pickRecommendedCommunities(
    recommendationCandidates,
    recommendationPage
  );

  function handleTabChange(value: string) {
    if (value === 'explore' || value === 'following') setFeedTab(value);
  }

  function handleSortChange(values: readonly string[]) {
    const [value] = values;
    if (value === 'time' || value === 'hot') setSortMode(value);
  }

  return (
    <ForumColumn width="wide" className="py-4 sm:py-6">
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start xl:gap-6">
        <div className="min-w-0">
          <Tabs value={feedTab} onValueChange={handleTabChange} className="gap-0">
            <div className="flex items-center justify-between gap-3 px-4 pb-3">
              <TabsList variant="line" aria-label="首页内容" className="gap-6">
                <TabsTrigger value="explore" className="px-0 text-base">
                  探索新鲜
                </TabsTrigger>
                <TabsTrigger value="following" className="px-0 text-base">
                  我的关注
                </TabsTrigger>
              </TabsList>
              <ToggleGroup
                value={[sortMode]}
                onValueChange={handleSortChange}
                variant="outline"
                spacing={1}
                aria-label="帖子排序方式"
              >
                <ToggleGroupItem
                  value="time"
                  size="sm"
                  className="rounded-full bg-background px-2.5 text-xs text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:text-foreground"
                >
                  按时间
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="hot"
                  size="sm"
                  className="rounded-full bg-background px-2.5 text-xs text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:text-foreground"
                >
                  按热度
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <TabsContent value="explore">
              <PostFeed ariaLabel="探索新鲜帖子" emptyText="暂时没有新帖子" posts={explorePosts} />
            </TabsContent>
            <TabsContent value="following">
              <PostFeed
                ariaLabel="关注社区的帖子"
                emptyText="加入社区后，新帖子会出现在这里"
                posts={followingPosts}
              />
            </TabsContent>
          </Tabs>
        </div>
        <aside
          aria-label="首页推荐"
          className="hidden xl:flex xl:flex-col xl:gap-6 xl:self-stretch"
        >
          <ForumPosterGallery />
          <div className="sticky top-20">
            <ForumCommunityRecommendations
              communities={recommendedCommunities}
              onRefresh={
                recommendationCandidates.length > 4
                  ? () => setRecommendationPage((current) => current + 1)
                  : undefined
              }
            />
          </div>
        </aside>
      </div>
    </ForumColumn>
  );
};
