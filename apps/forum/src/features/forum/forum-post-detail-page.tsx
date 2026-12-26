import * as React from 'react';
import { useParams } from 'react-router';

import {
  getPublicProfile,
  type PublicProfile,
  useCurrentUserProfile,
  userProfilePath,
} from '@/features/account';

import { ForumBackButton } from './components/forum-back-button';
import { ForumColumn } from './components/forum-column';
import { ForumCommentsSection } from './components/forum-comments-section';
import { ForumPostItem } from './components/forum-post-item';
import { forumCommentsByPost } from './forum-comments';
import { forumFeedPosts } from './forum-feed';
import { recordPostView } from './forum-history';
import { FORUM_HOME_PATH } from './forum-routes';

export const ForumPostDetailPage: React.FC = () => {
  const { postId } = useParams();
  const currentProfile = useCurrentUserProfile();
  const post = forumFeedPosts.find((item) => item.id === postId);
  let author: PublicProfile | undefined;
  if (post) {
    if (currentProfile.username === post.authorUid) {
      author = {
        username: post.authorUid,
        displayName: currentProfile.displayName ?? post.authorUid,
        avatar: currentProfile.avatar,
        bio: currentProfile.bio,
      };
    } else {
      author = getPublicProfile(post.authorUid);
    }
  }
  React.useEffect(() => {
    if (post) recordPostView(post.id);
  }, [post]);

  if (!post) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <ForumBackButton to={FORUM_HOME_PATH} />
        <div className="mt-8 rounded-lg border border-dashed p-10 text-center">
          <h1 className="m-0 text-xl font-semibold text-foreground">帖子不存在</h1>
          <p className="m-0 mt-2 text-sm text-muted-foreground">
            这篇帖子可能已被删除，或者链接有误。
          </p>
        </div>
      </ForumColumn>
    );
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumBackButton to={FORUM_HOME_PATH} />
      <div className="mt-2">
        <ForumPostItem
          post={post}
          author={author}
          authorHref={author ? userProfilePath(author.username) : undefined}
        />
      </div>
      <ForumCommentsSection key={post.id} initialComments={forumCommentsByPost[post.id] ?? []} />
    </ForumColumn>
  );
};
