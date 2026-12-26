import { Toggle } from '@wisepen/base-components/components/toggle';
import { Check, Plus } from 'lucide-react';
import * as React from 'react';
import { useParams } from 'react-router';

import { ForumBackButton } from './components/forum-back-button';
import { ForumColumn } from './components/forum-column';
import { ForumCommunityAvatar } from './components/forum-community-avatar';
import { ForumPostItem } from './components/forum-post-item';
import {
  findForumCommunityBySlug,
  type ForumCommunityId,
  readJoinedCommunities,
  writeJoinedCommunities,
} from './forum-community';
import { forumFeedPosts } from './forum-feed';
import { useRecentCommunitiesStore } from './forum-recent-communities';
import { FORUM_COMMUNITIES_PATH, forumPostPath } from './forum-routes';

export const ForumCommunityFeedPage: React.FC = () => {
  const { communitySlug } = useParams();
  const community = communitySlug ? findForumCommunityBySlug(communitySlug) : undefined;
  const [joinedCommunities, setJoinedCommunities] = React.useState<ReadonlySet<ForumCommunityId>>(
    () => new Set(readJoinedCommunities())
  );
  const visitCommunity = useRecentCommunitiesStore((state) => state.visitCommunity);

  React.useEffect(() => {
    if (community) visitCommunity(community.id);
  }, [community, visitCommunity]);

  if (!community) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <div className="px-4 pb-6">
          <ForumBackButton to={FORUM_COMMUNITIES_PATH} />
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

  const communityId = community.id;
  const posts = forumFeedPosts.filter((post) => post.communityId === communityId);
  const joined = joinedCommunities.has(communityId);
  const membershipLabel = joined ? `离开${community.name}社区` : `加入${community.name}社区`;

  function handleJoinedChange(nextJoined: boolean) {
    setJoinedCommunities((current) => {
      const next = new Set(current);
      if (nextJoined) next.add(communityId);
      else next.delete(communityId);
      writeJoinedCommunities([...next]);
      return next;
    });
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4 pb-3">
        <ForumBackButton to={FORUM_COMMUNITIES_PATH} />
      </div>
      <header className="mx-4 flex items-start justify-between gap-4 border-b pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <ForumCommunityAvatar community={community} size="lg" className="size-11" />
          <div className="min-w-0">
            <h1 className="m-0 text-xl font-semibold tracking-tight text-foreground">
              {community.name}
            </h1>
            <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
              {community.description}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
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
        <Toggle
          pressed={joined}
          onPressedChange={handleJoinedChange}
          size="sm"
          aria-label={membershipLabel}
          title={membershipLabel}
          className="shrink-0 rounded-full px-2.5 text-muted-foreground aria-pressed:bg-signal-soft aria-pressed:text-signal-ink hover:aria-pressed:bg-signal-soft hover:aria-pressed:text-signal-ink"
        >
          {joined ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
          {joined ? '已加入' : '加入'}
        </Toggle>
      </header>
      {posts.length > 0 ? (
        <section aria-label={`${community.name}社区帖子`} className="divide-y divide-border">
          {posts.map((post) => (
            <ForumPostItem key={post.id} post={post} href={forumPostPath(post.id)} />
          ))}
        </section>
      ) : (
        <p className="m-0 px-4 py-16 text-center text-sm text-muted-foreground">
          这个社区还没有帖子
        </p>
      )}
    </ForumColumn>
  );
};
