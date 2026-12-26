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
import { getForumCommunityRole, useForumCommunities } from './forum-community';
import { getForumPostById } from './forum-feed';
import { recordPostView } from './forum-history';
import { getPostModeration, useForumPostModerationStore } from './forum-moderation';
import { FORUM_HOME_PATH, forumCommunityPath } from './forum-routes';
import { useForumViewerId } from './forum-viewer';

export const ForumPostDetailPage: React.FC = () => {
  const { postId } = useParams();
  const currentProfile = useCurrentUserProfile();
  const communities = useForumCommunities();
  const viewerId = useForumViewerId();
  const moderationEntries = useForumPostModerationStore((state) => state.entries);
  const post = postId ? getForumPostById(postId) : undefined;
  const moderation = post ? getPostModeration(moderationEntries, post.id) : {};
  const community = post
    ? communities.find((item) => item.id === post.communityId)
    : undefined;
  const backFallback = community ? forumCommunityPath(community.slug) : FORUM_HOME_PATH;
  const canManage = community ? getForumCommunityRole(community, viewerId) !== null : false;
  const isRemovedForViewer = Boolean(moderation.removed && !canManage);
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
    if (post && !isRemovedForViewer) recordPostView(post.id);
  }, [isRemovedForViewer, post]);

  if (!post || isRemovedForViewer) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <ForumBackButton fallbackTo={backFallback} />
        <div className="mt-8 rounded-lg border border-dashed p-10 text-center">
          <h1 className="m-0 text-xl font-semibold text-foreground">
            {isRemovedForViewer ? '帖子已移除' : '帖子不存在'}
          </h1>
          <p className="m-0 mt-2 text-sm text-muted-foreground">
            {isRemovedForViewer
              ? '这篇帖子已被社区管理员移除。'
              : '这篇帖子可能已被删除，或者链接有误。'}
          </p>
        </div>
      </ForumColumn>
    );
  }

  const readOnlyMessage = moderation.locked
    ? '帖子已锁定，暂时不能发表新评论。'
    : community?.status === 'archived'
      ? '社区已归档，评论已锁定。'
      : undefined;

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumBackButton fallbackTo={backFallback} />
      <div className="mt-2">
        <ForumPostItem
          post={post}
          author={author}
          authorHref={author ? userProfilePath(author.username) : undefined}
          pinned={moderation.pinned}
          locked={moderation.locked}
        />
      </div>
      <ForumCommentsSection
        key={post.id}
        initialComments={forumCommentsByPost[post.id] ?? []}
        readOnly={Boolean(readOnlyMessage)}
        readOnlyMessage={readOnlyMessage}
      />
    </ForumColumn>
  );
};
