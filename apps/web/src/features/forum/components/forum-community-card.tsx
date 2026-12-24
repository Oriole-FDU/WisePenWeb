import { Toggle } from '@wisepen/base-components/components/toggle';
import { Check, Plus } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

import type { ForumCommunity } from '../forum-community';
import { forumCommunityPath } from '../forum-routes';
import { ForumCommunityIcon } from './forum-community-icon';

interface ForumCommunityCardProps {
  community: ForumCommunity;
  joined: boolean;
  onJoinedChange: (joined: boolean) => void;
}

export const ForumCommunityCard: React.FC<ForumCommunityCardProps> = ({
  community,
  joined,
  onJoinedChange,
}) => {
  const membershipLabel = joined
    ? `离开${community.name}社区`
    : `加入${community.name}社区`;

  return (
    <article className="group/card relative min-h-32 rounded-lg border bg-card p-4 transition-colors duration-150 hover:bg-neutral-50 focus-within:bg-neutral-50">
      <Link
        to={forumCommunityPath(community.slug)}
        aria-label={`进入${community.name}社区`}
        className="absolute inset-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      />
      <div className="pointer-events-none relative z-10 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 [&_svg]:size-5">
          <ForumCommunityIcon icon={community.icon} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-base leading-6 font-semibold text-foreground group-hover/card:underline group-hover/card:underline-offset-[3px]">
            {community.name}
          </h3>
          <p className="m-0 mt-0.5 text-xs leading-5 text-muted-foreground">
            {community.memberCount.toLocaleString('zh-CN')} 成员
          </p>
        </div>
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
      </div>
      <p className="pointer-events-none relative z-10 mt-2 mb-0 line-clamp-2 text-sm leading-6 text-muted-foreground">
        {community.description}
      </p>
    </article>
  );
};
