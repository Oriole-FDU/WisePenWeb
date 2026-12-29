import { useQuery } from '@tanstack/react-query';
import { Button } from '@wisepen/base-components/components/button';
import * as React from 'react';
import { useLocation, useParams } from 'react-router';

import { ForumApiError } from '../apis/forum-api';
import { CampusPost } from '../components/content/campus-post';
import { ForumCommentsSection } from '../components/content/forum-comments-section';
import { ForumBackButton } from '../components/layout/forum-back-button';
import { ForumColumn } from '../components/layout/forum-column';
import { FORUM_HOME_PATH } from '../lib/forum-routes';
import { getForumCommunityById } from '../state/forum-community';
import { getForumPostById } from '../state/forum-feed';
import { recordPostView } from '../state/forum-history';
import { getPostModeration, useForumPostModerationStore } from '../state/forum-moderation';
import { useForumApi } from '../state/use-forum-api';

export const ForumPostDetailPage: React.FC = () => {
  const { postId = '' } = useParams();
  const { hash } = useLocation();
  const { api, enabled, key } = useForumApi();
  const detail = useQuery({
    queryKey: [...key, 'post', postId],
    enabled,
    retry: false,
    queryFn: () => api.post(postId),
  });
  const post = detail.data;
  const entries = useForumPostModerationStore((state) => state.entries);
  const moderation = getPostModeration(entries, postId);
  const community = getForumCommunityById(getForumPostById(postId)?.communityId ?? 'campus');
  const readOnlyMessage = moderation.locked
    ? '帖子已锁定，暂时不能发表新评论。'
    : community.status === 'archived'
      ? '社区已归档，评论已锁定。'
      : undefined;
  const loaded = Boolean(post);
  React.useEffect(() => {
    if (!loaded) return;
    recordPostView(postId);
    if (hash === '#comments') document.getElementById('comments')?.scrollIntoView();
  }, [loaded, postId, hash]);

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumBackButton fallbackTo={FORUM_HOME_PATH} />
      {post ? (
        <>
          <div className="mt-2">
            <CampusPost detail post={post} locked={moderation.locked} pinned={moderation.pinned} />
          </div>
          <ForumCommentsSection
            key={post.id}
            postId={post.id}
            count={post.stats.comments}
            readOnlyMessage={readOnlyMessage}
          />
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 py-6 text-sm text-muted-foreground">
          {detail.isError ? (
            <>
              <p role="alert">
                {detail.error instanceof ForumApiError
                  ? detail.error.message
                  : '帖子加载失败，请重试。'}
              </p>
              <Button variant="outline" onClick={() => void detail.refetch()}>
                重试
              </Button>
            </>
          ) : (
            '正在加载帖子…'
          )}
        </div>
      )}
    </ForumColumn>
  );
};
