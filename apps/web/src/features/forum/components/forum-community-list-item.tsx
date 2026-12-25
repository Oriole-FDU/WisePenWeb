import { Button, buttonVariants } from '@wisepen/base-components/components/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@wisepen/base-components/components/tooltip';
import { Settings } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

import {
  type ForumCommunity,
  type ForumCommunityRole,
  formatCommunityActivity,
} from '../forum-community';
import { getForumCommunityPostCount } from '../forum-feed';
import { forumCommunityManagePath, forumCommunityPath } from '../forum-routes';
import { ForumCommunityAvatar } from './forum-community-avatar';

interface ForumCommunityListItemProps {
  community: ForumCommunity;
  mode: 'joined' | 'managed';
  onLeave?: () => void;
  role: ForumCommunityRole | null;
}

interface CommunityStatsProps {
  community: ForumCommunity;
}

const CommunityStats: React.FC<CommunityStatsProps> = ({ community }) => {
  const postCount = getForumCommunityPostCount(community.id);
  return (
    <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
      <div className="flex items-center gap-1.5">
        <dt>成员数</dt>
        <dd className="m-0 font-medium text-foreground tabular-nums">
          {community.memberCount.toLocaleString('zh-CN')}
        </dd>
      </div>
      <div className="flex items-center gap-1.5">
        <dt>帖子数</dt>
        <dd className="m-0 font-medium text-foreground tabular-nums">{postCount}</dd>
      </div>
      <div className="flex items-center gap-1.5">
        <dt>待处理</dt>
        <dd className="m-0 font-medium text-foreground tabular-nums">0</dd>
      </div>
      <div className="flex items-center gap-1.5">
        <dt>最近活跃</dt>
        <dd className="m-0 font-medium text-foreground">
          {formatCommunityActivity(community.lastActiveAt)}
        </dd>
      </div>
    </dl>
  );
};

export const ForumCommunityListItem: React.FC<ForumCommunityListItemProps> = ({
  community,
  mode,
  onLeave,
  role,
}) => {
  const isJoined = mode === 'joined';
  const isOwner = role === 'owner';

  return (
    <article className="flex items-start gap-3 py-4">
      <ForumCommunityAvatar community={community} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={forumCommunityPath(community.slug)}
            className="truncate text-base font-semibold text-foreground underline-offset-[3px] hover:underline"
          >
            {community.name}
          </Link>
          {role === 'owner' && (
            <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-neutral-50">
              拥有者
            </span>
          )}
          {role === 'moderator' && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground/70">
              版主
            </span>
          )}
          {community.status === 'archived' && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
              已归档
            </span>
          )}
        </div>
        <p className="m-0 mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {community.description}
        </p>
        <CommunityStats community={community} />
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
        {isJoined ? (
          <>
            <Link
              to={forumCommunityPath(community.slug)}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              进入社区
            </Link>
            {isOwner ? (
              <TooltipProvider delay={0}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span
                        className="inline-flex cursor-not-allowed rounded-lg"
                      />
                    }
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled
                      aria-label={`退出${community.name}社区`}
                      className="text-muted-foreground"
                    >
                      退出
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    你是社区拥有者，转让所有权后才能退出
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`退出${community.name}社区`}
                onClick={onLeave}
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:border-destructive/40 focus-visible:ring-destructive/20"
              >
                退出
              </Button>
            )}
          </>
        ) : (
          <>
            <Link
              to={forumCommunityManagePath(community.slug)}
              className={buttonVariants({ size: 'sm' })}
            >
              <Settings aria-hidden="true" />
              管理
            </Link>
            <Link
              to={forumCommunityPath(community.slug)}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              进入社区
            </Link>
          </>
        )}
      </div>
    </article>
  );
};
