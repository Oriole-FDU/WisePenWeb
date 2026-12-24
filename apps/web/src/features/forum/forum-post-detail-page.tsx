import { buttonVariants } from '@wisepen/base-components/components/button';
import { ArrowLeft } from 'lucide-react';
import type * as React from 'react';
import { Link, useParams } from 'react-router';

import { ForumColumn } from './components/forum-column';
import { ForumCommentsSection } from './components/forum-comments-section';
import { ForumPostItem } from './components/forum-post-item';
import { forumCommentsByPost } from './forum-comments';
import { forumFeedPosts } from './forum-feed';
import { FORUM_HOME_PATH } from './forum-routes';

export const ForumPostDetailPage: React.FC = () => {
  const { postId } = useParams();
  const post = forumFeedPosts.find((item) => item.id === postId);
  const backLinkClass = buttonVariants({
    variant: 'ghost',
    size: 'sm',
    className: 'ml-1.5 rounded-full text-muted-foreground',
  });

  if (!post) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <Link to={FORUM_HOME_PATH} className={backLinkClass}>
          <ArrowLeft aria-hidden="true" />
          返回论坛
        </Link>
        <div className="mt-8 rounded-lg border border-dashed p-10 text-center">
          <h1 className="m-0 text-xl font-semibold text-foreground">帖子不存在</h1>
          <p className="m-0 mt-2 text-sm text-muted-foreground">这篇帖子可能已被删除，或者链接有误。</p>
        </div>
      </ForumColumn>
    );
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <Link to={FORUM_HOME_PATH} className={backLinkClass}>
        <ArrowLeft aria-hidden="true" />
        返回论坛
      </Link>
      <div className="mt-2">
        <ForumPostItem post={post} />
      </div>
      <ForumCommentsSection
        key={post.id}
        initialComments={forumCommentsByPost[post.id] ?? []}
      />
    </ForumColumn>
  );
};
