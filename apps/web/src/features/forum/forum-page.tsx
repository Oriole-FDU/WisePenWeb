import type * as React from 'react';

import { ForumColumn } from './components/forum-column';
import { ForumPostItem } from './components/forum-post-item';
import { forumFeedPosts } from './forum-feed';
import { forumPostPath } from './forum-routes';

export const ForumPage: React.FC = () => {
  return (
    <ForumColumn>
      <section aria-label="社区帖子" className="divide-y divide-border">
        {forumFeedPosts.map((post) => (
          <ForumPostItem key={post.id} post={post} href={forumPostPath(post.id)} />
        ))}
      </section>
    </ForumColumn>
  );
};
