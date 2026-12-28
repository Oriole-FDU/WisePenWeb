import { buttonVariants } from '@wisepen/base-components/components/button';
import { Toggle } from '@wisepen/base-components/components/toggle';
import { Check, Plus, Settings } from 'lucide-react';
import * as React from 'react';
import { Link, useParams } from 'react-router';

import { ForumCommunityAvatar } from '../components/community/forum-community-avatar';
import { ForumPostItem } from '../components/content/forum-post-item';
import { ForumBackButton } from '../components/layout/forum-back-button';
import { ForumColumn } from '../components/layout/forum-column';
import { getForumCommunityCategory } from '../lib/forum-community';
import { getForumCommunityRole, isForumCommunityJoined } from '../lib/forum-community-permissions';
import {
  FORUM_COMMUNITIES_PATH,
  forumCommunityManagePath,
  forumPostPath,
} from '../lib/forum-routes';
import {
  useForumCommunities,
  useForumCommunityStore,
  useForumJoinedIds,
} from '../state/forum-community';
import { readForumFeedPosts } from '../state/forum-feed';
import { getPostModeration, useForumPostModerationStore } from '../state/forum-moderation';
import { useRecentCommunitiesStore } from '../state/forum-recent-communities';
import { useForumViewerId } from '../state/forum-viewer';

export const ForumCommunityFeedPage: React.FC = () => {
  const { communitySlug } = useParams();
  const communities = useForumCommunities();
  const joinedIds = useForumJoinedIds();
  const viewerId = useForumViewerId();
  const community = communitySlug
    ? communities.find((item) => item.slug === communitySlug)
    : undefined;
  const setJoined = useForumCommunityStore((state) => state.setJoined);
  const moderationEntries = useForumPostModerationStore((state) => state.entries);
  const visitCommunity = useRecentCommunitiesStore((state) => state.visitCommunity);
  const communityId = community?.id;

  React.useEffect(() => {
    if (communityId) visitCommunity(communityId);
  }, [communityId, visitCommunity]);

  if (!community) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <div className="px-4 pb-6">
          <ForumBackButton fallbackTo={FORUM_COMMUNITIES_PATH} />
          <div className="mt-8 rounded-lg border border-dashed p-10 text-center">
            <h1 className="m-0 text-xl font-semibold text-foreground">社区不存在</h1>
            <p className="m-0 mt-2 text-sm text-muted-foreground">
              这个社区可能已停用，或链接有误。
            </p>
          </div>
        </div>
      </ForumColumn>
    );
  }

  const resolvedCommunity = community;
  const role = getForumCommunityRole(community, viewerId);
  const joined = isForumCommunityJoined(community, joinedIds, viewerId);
  const isArchived = community.status === 'archived';
  const posts = readForumFeedPosts()
    .filter((post) => post.communityId === community.id)
    .map((post, index) => ({
      post,
      index,
      moderation: getPostModeration(moderationEntries, post.id),
    }))
    .filter(({ moderation }) => !moderation.removed)
    .sort(
      (a, b) =>
        Number(Boolean(b.moderation.pinned)) - Number(Boolean(a.moderation.pinned)) ||
        a.index - b.index
    );
  const membershipLabel = joined ? `离开${community.name}社区` : `加入${community.name}社区`;

  function handleJoinedChange(nextJoined: boolean) {
    setJoined(resolvedCommunity.id, nextJoined, viewerId);
  }

  return (
    <ForumColumn width="wide" className="py-4 sm:py-6">
      <div className="px-4 pb-3">
        <ForumBackButton fallbackTo={FORUM_COMMUNITIES_PATH} />
      </div>
      <header className="mx-4 flex items-start justify-between gap-4 border-b pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <ForumCommunityAvatar community={community} size="lg" className="size-11" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="m-0 text-xl font-semibold tracking-tight text-foreground">
                {community.name}
              </h1>
              {isArchived && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  已归档
                </span>
              )}
            </div>
            <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
              {community.description}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span>{getForumCommunityCategory(community.categoryId).name}</span>
              <span aria-hidden="true">·</span>
              <span>{community.memberCount.toLocaleString('zh-CN')} 成员</span>
              <span aria-hidden="true">·</span>
              <span>{posts.length} 帖子</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {community.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
        {role ? (
          <Link
            to={forumCommunityManagePath(community.slug)}
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
          >
            <Settings aria-hidden="true" />
            管理社区
          </Link>
        ) : (
          <Toggle
            pressed={joined}
            onPressedChange={handleJoinedChange}
            disabled={isArchived}
            size="sm"
            aria-label={membershipLabel}
            title={isArchived ? '社区已归档' : membershipLabel}
            className="shrink-0 rounded-full px-2.5 text-muted-foreground aria-pressed:bg-signal-soft aria-pressed:text-signal-ink hover:aria-pressed:bg-signal-soft hover:aria-pressed:text-signal-ink"
          >
            {joined ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {isArchived ? '已归档' : joined ? '已加入' : '加入'}
          </Toggle>
        )}
      </header>
      {isArchived && (
        <div className="mx-4 mt-4 rounded-lg bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
          社区已归档，内容保持只读。
        </div>
      )}
      <div className="mt-5 xl:grid xl:grid-cols-[minmax(0,1fr)_16rem] xl:items-start xl:gap-8">
        <div className="min-w-0">
          {posts.length > 0 ? (
            <section aria-label={`${community.name}社区帖子`} className="divide-y divide-border">
              {posts.map(({ post, moderation }) => (
                <ForumPostItem
                  key={post.id}
                  post={post}
                  href={forumPostPath(post.id)}
                  pinned={moderation.pinned}
                  locked={moderation.locked}
                />
              ))}
            </section>
          ) : (
            <p className="m-0 px-4 py-16 text-center text-sm text-muted-foreground">
              这个社区还没有帖子
            </p>
          )}
        </div>
        {community.rules.length > 0 && (
          <aside className="hidden min-w-0 pr-4 xl:block">
            <section
              aria-labelledby="community-rules-title"
              className="sticky top-20 rounded-lg bg-muted/40 px-4 py-3"
            >
              <h2 id="community-rules-title" className="m-0 text-sm font-semibold text-foreground">
                社区规则
              </h2>
              <ol className="m-0 mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
                {community.rules.map((rule) => (
                  <li key={rule.id}>{rule.text}</li>
                ))}
              </ol>
            </section>
          </aside>
        )}
      </div>
    </ForumColumn>
  );
};
