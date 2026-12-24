import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import * as React from 'react';

import { ForumColumn } from './components/forum-column';
import { ForumPostItem } from './components/forum-post-item';
import { readJoinedCommunities } from './forum-community';
import { forumFeedPosts } from './forum-feed';
import type { ForumPost } from './forum-post';
import { forumPostPath } from './forum-routes';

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
    (a, b) => b.stats.likes - a.stats.likes || b.stats.comments - a.stats.comments,
  );
}

export const ForumPage: React.FC = () => {
  const [feedTab, setFeedTab] = React.useState<FeedTab>('explore');
  const [sortMode, setSortMode] = React.useState<FeedSort>('time');
  const joinedCommunities = new Set(readJoinedCommunities());
  const explorePosts = sortPosts(forumFeedPosts, sortMode);
  const followingPosts = sortPosts(
    forumFeedPosts.filter((post) => joinedCommunities.has(post.communityId)),
    sortMode,
  );

  function handleTabChange(value: string) {
    if (value === 'explore' || value === 'following') setFeedTab(value);
  }

  function handleSortChange(values: readonly string[]) {
    const [value] = values;
    if (value === 'time' || value === 'hot') setSortMode(value);
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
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
    </ForumColumn>
  );
};
