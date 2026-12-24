import type * as React from 'react';

import { ForumPostItem } from './components/forum-post-item';
import { forumFeedPosts } from './forum-feed';

export const ForumPage: React.FC = () => {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-2 sm:px-6 sm:py-4">
      <section aria-label="论坛帖子" className="divide-y divide-border">
        {forumFeedPosts.map((post) => (
          <ForumPostItem key={post.id} post={post} />
        ))}
      </section>
    </div>
  );
};
