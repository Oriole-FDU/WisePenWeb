import { Button, buttonVariants } from '@wisepen/base-components/components/button';
import { History, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { FORUM_HOME_PATH, forumPostPath } from '../lib/forum-routes';
import { getForumCommunityById } from '../state/forum-community';
import { readForumFeedPosts } from '../state/forum-feed';
import {
  clearRecentPostViews,
  formatViewedAt,
  readRecentPostViews,
  type RecentPostView,
} from '../state/forum-history';
import type { ForumPost } from '../types/forum-post';

interface RecentPostEntry {
  post: ForumPost;
  view: RecentPostView;
}

function readEntries(): RecentPostEntry[] {
  const posts = readForumFeedPosts();
  return readRecentPostViews()
    .map((view) => {
      const post = posts.find((item) => item.id === view.postId);
      return post ? { post, view } : null;
    })
    .filter((entry): entry is RecentPostEntry => entry !== null);
}

function postSummary(entry: RecentPostEntry): string {
  const { content } = entry.post;
  if (content.kind === 'text') return content.excerpt;
  if (content.kind === 'image') return `图片 · ${content.alt}`;
  return `视频 · ${content.duration} · ${content.alt}`;
}

export const ForumHistoryPage: React.FC = () => {
  const [entries, setEntries] = React.useState(readEntries);

  function handleClear() {
    clearRecentPostViews();
    setEntries([]);
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumPageHeading
        id="recent-history-title"
        title="最近浏览"
        className="mx-4"
        actions={
          entries.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="rounded-full text-muted-foreground hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
              清空浏览记录
            </Button>
          ) : undefined
        }
      />
      {entries.length > 0 ? (
        <section aria-labelledby="recent-history-title" className="divide-y divide-border">
          {entries.map((entry) => (
            <article
              key={entry.post.id}
              className="px-4 py-4 transition-colors hover:bg-neutral-50 focus-within:bg-neutral-50"
            >
              <Link
                to={forumPostPath(entry.post.id)}
                className="group/history block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {getForumCommunityById(entry.post.communityId).name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time>浏览于 {formatViewedAt(entry.view.viewedAt)}</time>
                </div>
                <h2 className="mt-2 mb-0 text-base leading-7 font-semibold text-foreground group-hover/history:underline group-hover/history:underline-offset-[3px]">
                  {entry.post.title}
                </h2>
                <p className="mt-1.5 mb-0 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  {postSummary(entry)}
                </p>
              </Link>
            </article>
          ))}
        </section>
      ) : (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <History aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="m-0 text-base font-semibold text-foreground">还没有浏览记录</h2>
            <p className="m-0 mt-1 text-sm text-muted-foreground">
              打开帖子后会自动记录在这里，方便继续阅读。
            </p>
          </div>
          <Link to={FORUM_HOME_PATH} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            去社区看看
          </Link>
        </div>
      )}
    </ForumColumn>
  );
};
