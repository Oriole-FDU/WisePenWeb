import { buttonVariants } from '@wisepen/base-components/components/button';
import { Toggle } from '@wisepen/base-components/components/toggle';
import { cn } from 'cn';
import { Check, Plus, Settings } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

import { getForumCommunityCategory } from '../../lib/forum-community';
import { forumCommunityManagePath, forumCommunityPath } from '../../lib/forum-routes';
import type { ForumCommunity, ForumCommunityRole } from '../../types/forum-community';
import { ForumCommunityAvatar } from './forum-community-avatar';

interface ForumCommunityCardProps {
  community: ForumCommunity;
  joined: boolean;
  onJoinedChange: (joined: boolean) => void;
  role?: ForumCommunityRole | null;
  variant?: 'card' | 'row';
}

export const ForumCommunityCard: React.FC<ForumCommunityCardProps> = ({
  community,
  joined,
  onJoinedChange,
  role = null,
  variant = 'card',
}) => {
  const membershipLabel = joined ? `离开${community.name}社区` : `加入${community.name}社区`;
  const action = role ? (
    <Link
      to={forumCommunityManagePath(community.slug)}
      className={buttonVariants({ variant: 'outline', size: 'sm', className: 'rounded-full' })}
    >
      <Settings aria-hidden="true" />
      管理
    </Link>
  ) : (
    <Toggle
      pressed={joined}
      onPressedChange={onJoinedChange}
      size="sm"
      aria-label={membershipLabel}
      title={membershipLabel}
      className="pointer-events-auto shrink-0 rounded-full px-2.5 text-muted-foreground hover:aria-pressed:bg-signal-soft hover:aria-pressed:text-signal-ink aria-pressed:bg-signal-soft aria-pressed:text-signal-ink"
    >
      {joined ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
      {joined ? '已加入' : '加入'}
    </Toggle>
  );

  if (variant === 'row') {
    return (
      <article className="flex items-start gap-3 py-4">
        <Link
          to={forumCommunityPath(community.slug)}
          aria-label={`进入${community.name}社区`}
          className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ForumCommunityAvatar community={community} size="lg" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              to={forumCommunityPath(community.slug)}
              className="min-w-0 text-base leading-6 font-semibold text-foreground underline-offset-[3px] hover:underline"
            >
              <h3 className="m-0 truncate">{community.name}</h3>
            </Link>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
              {getForumCommunityCategory(community.categoryId).name}
            </span>
          </div>
          <p className="m-0 mt-0.5 text-xs leading-5 text-muted-foreground">
            {community.memberCount.toLocaleString('zh-CN')} 成员
          </p>
          <p className="m-0 mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {community.description}
          </p>
        </div>
        <div className="relative z-10 shrink-0">{action}</div>
      </article>
    );
  }

  return (
    <article className="group/card relative min-h-32 rounded-lg border bg-card p-4 transition-colors duration-150 hover:bg-neutral-50 focus-within:bg-neutral-50">
      <Link
        to={forumCommunityPath(community.slug)}
        aria-label={`进入${community.name}社区`}
        className="absolute inset-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      />
      <div className="pointer-events-none relative z-10 flex items-start gap-3">
        <ForumCommunityAvatar community={community} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-base leading-6 font-semibold text-foreground group-hover/card:underline group-hover/card:underline-offset-[3px]">
            {community.name}
          </h3>
          <p className="m-0 mt-0.5 text-xs leading-5 text-muted-foreground">
            {community.memberCount.toLocaleString('zh-CN')} 成员
          </p>
        </div>
        <div className={cn('pointer-events-auto relative z-20 shrink-0')}>{action}</div>
      </div>
      <p className="pointer-events-none relative z-10 mt-2 mb-0 line-clamp-2 text-sm leading-6 text-muted-foreground">
        {community.description}
      </p>
    </article>
  );
};
