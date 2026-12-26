import { buttonVariants } from '@wisepen/base-components/components/button';
import { Bookmark } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { ForumPostItem } from '../components/content/forum-post-item';
import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { defaultFavoritePostIds } from '../data';
import { FORUM_HOME_PATH, forumPostPath } from '../lib/forum-routes';
import { forumFeedPosts } from '../state/forum-feed';

export const ForumFavoritesPage: React.FC = () => {
  const [savedIds, setSavedIds] = React.useState([...defaultFavoritePostIds]);
  const savedPosts = forumFeedPosts.filter((post) => savedIds.includes(post.id));

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumPageHeading id="favorites-title" title="我的收藏" className="mx-4" />
      {savedPosts.length > 0 ? (
        <section aria-labelledby="favorites-title" className="divide-y divide-border">
          {savedPosts.map((post) => (
            <ForumPostItem
              key={post.id}
              post={post}
              href={forumPostPath(post.id)}
              defaultBookmarked
              onBookmarkChange={(bookmarked) => {
                if (!bookmarked) {
                  setSavedIds((current) => current.filter((id) => id !== post.id));
                }
              }}
            />
          ))}
        </section>
      ) : (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <Bookmark aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="m-0 text-base font-semibold text-foreground">还没有收藏</h2>
            <p className="m-0 mt-1 text-sm text-muted-foreground">
              在帖子底部点击收藏，稍后可以在这里继续阅读。
            </p>
          </div>
          <Link to={FORUM_HOME_PATH} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            去论坛看看
          </Link>
        </div>
      )}
    </ForumColumn>
  );
};
