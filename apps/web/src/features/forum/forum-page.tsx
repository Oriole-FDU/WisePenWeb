import { useSidebar } from '@wisepen/base-components/components/sidebar';
import type * as React from 'react';

import { ForumPostItem } from './components/forum-post-item';
import { forumFeedPosts } from './forum-feed';

export const ForumPage: React.FC = () => {
  const { isMobile, state } = useSidebar();
  const marginLeft =
    state === 'expanded'
      ? 'max(0px, calc((100vw - 48rem) / 2 - var(--sidebar-width)))'
      : 'max(0px, calc((100vw - 48rem) / 2 - var(--sidebar-width-icon) - 3rem))';

  return (
    <div
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-2 transition-[margin-left] duration-200 ease-linear motion-reduce:transition-none sm:px-6 sm:py-4"
      style={isMobile ? undefined : { marginLeft }}
    >
      <section aria-label="论坛帖子" className="divide-y divide-border">
        {forumFeedPosts.map((post) => (
          <ForumPostItem key={post.id} post={post} />
        ))}
      </section>
    </div>
  );
};
