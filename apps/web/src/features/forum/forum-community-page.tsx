import { Toggle } from '@wisepen/base-components/components/toggle';
import { Check, Plus } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { ForumColumn } from './components/forum-column';
import { ForumCommunityIcon } from './components/forum-community-icon';
import {
  type ForumCommunityId,
  forumCommunities,
  readJoinedCommunities,
  writeJoinedCommunities,
} from './forum-community';
import { forumCommunityPath } from './forum-routes';

export const ForumCommunityPage: React.FC = () => {
  const [joinedCommunities, setJoinedCommunities] = React.useState<
    ReadonlySet<ForumCommunityId>
  >(() => new Set(readJoinedCommunities()));

  function handleJoinedChange(communityId: ForumCommunityId, joined: boolean) {
    setJoinedCommunities((current) => {
      const next = new Set(current);
      if (joined) next.add(communityId);
      else next.delete(communityId);
      writeJoinedCommunities([...next]);
      return next;
    });
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <h1 className="sr-only">社区</h1>
      <div className="grid gap-3 px-4 sm:grid-cols-2">
        {forumCommunities.map((community) => {
          const joined = joinedCommunities.has(community.id);
          const membershipLabel = joined
            ? `离开${community.name}社区`
            : `加入${community.name}社区`;

          return (
            <article
              key={community.id}
              className="min-h-28 rounded-lg border bg-card p-4 transition-colors hover:bg-neutral-50 focus-within:bg-neutral-50"
            >
              <div className="flex items-start gap-3">
                <Link
                  to={forumCommunityPath(community.slug)}
                  className="group/community flex min-w-0 flex-1 items-start gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 [&_svg]:size-5">
                    <ForumCommunityIcon icon={community.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-baseline gap-2">
                      <h2 className="m-0 truncate text-sm font-semibold text-foreground group-hover/community:underline group-hover/community:underline-offset-[3px]">
                        {community.name}
                      </h2>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {community.memberCount.toLocaleString('zh-CN')} 成员
                      </span>
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-sm leading-6 text-muted-foreground">
                      {community.description}
                    </span>
                  </span>
                </Link>
                <Toggle
                  pressed={joined}
                  onPressedChange={(nextJoined) =>
                    handleJoinedChange(community.id, nextJoined)
                  }
                  size="sm"
                  aria-label={membershipLabel}
                  title={membershipLabel}
                  className="shrink-0 rounded-full px-2.5 text-muted-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary"
                >
                  {joined ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                  {joined ? '已加入' : '加入'}
                </Toggle>
              </div>
            </article>
          );
        })}
      </div>
    </ForumColumn>
  );
};
