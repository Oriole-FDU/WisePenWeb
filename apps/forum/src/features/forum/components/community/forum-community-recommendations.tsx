import { Button } from '@wisepen/base-components/components/button';
import { cn } from 'cn';
import { RefreshCw } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { forumCommunityPath } from '../../lib/forum-routes';
import type { ForumCommunity } from '../../state/forum-community';
import { ForumCommunityAvatar } from './forum-community-avatar';

interface ForumCommunityRecommendationsProps {
  communities: readonly ForumCommunity[];
  onRefresh?: () => void;
}

export const ForumCommunityRecommendations: React.FC<ForumCommunityRecommendationsProps> = ({
  communities,
  onRefresh,
}) => {
  const [refreshRound, setRefreshRound] = React.useState(0);

  if (communities.length === 0) return null;

  function handleRefresh() {
    if (!onRefresh) return;
    setRefreshRound((current) => current + 1);
    onRefresh();
  }

  return (
    <section aria-labelledby="home-community-recommendations-title">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="home-community-recommendations-title"
          className="m-0 text-base leading-6 font-semibold text-foreground"
        >
          猜你喜欢
        </h2>
        {onRefresh && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="换一换"
            title="换一换"
            onClick={handleRefresh}
            className="-mr-1 rounded-full text-muted-foreground hover:text-foreground"
          >
            <RefreshCw
              key={refreshRound}
              aria-hidden="true"
              className={refreshRound > 0 ? 'motion-safe:animate-spin' : undefined}
              style={
                refreshRound > 0
                  ? {
                      animationDuration: '600ms',
                      animationIterationCount: 1,
                      animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    }
                  : undefined
              }
            />
          </Button>
        )}
      </div>
      <div
        key={`${refreshRound}:${communities.map((community) => community.id).join('|')}`}
        className={cn(
          'mt-4 flex flex-col gap-3',
          refreshRound > 0 &&
            'animate-in fade-in-0 duration-500 ease-out motion-reduce:animate-none'
        )}
      >
        {communities.map((community) => (
          <Link
            key={community.id}
            to={forumCommunityPath(community.slug)}
            className="group flex items-start gap-3 rounded-lg border bg-card p-3 outline-none transition-colors duration-150 hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ForumCommunityAvatar community={community} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-foreground group-hover:underline group-hover:underline-offset-[3px]">
                  {community.name}
                </span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {community.memberCount.toLocaleString('zh-CN')} 成员
                </span>
              </span>
              <span className="mt-0.5 block truncate text-xs leading-5 text-muted-foreground">
                {community.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};
