import { buttonVariants } from '@wisepen/base-components/components/button';
import { Tabs, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import { Plus, UserRoundPlus, UsersRound } from 'lucide-react';
import type * as React from 'react';
import { Link, useSearchParams } from 'react-router';

import { ForumCommunityListItem } from '../components/community/forum-community-list-item';
import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { getForumCommunityRole, isForumCommunityJoined } from '../lib/forum-community-permissions';
import { FORUM_COMMUNITIES_NEW_PATH, FORUM_COMMUNITIES_PATH } from '../lib/forum-routes';
import {
  useForumCommunities,
  useForumCommunityStore,
  useForumJoinedIds,
} from '../state/forum-community';
import { useForumViewerId } from '../state/forum-viewer';

type MyCommunityTab = 'joined' | 'managed';

interface CommunityListEmptyStateProps {
  action: React.ReactNode;
  description: string;
  icon: React.ReactNode;
  title: string;
}

const CommunityListEmptyState: React.FC<CommunityListEmptyStateProps> = ({
  action,
  description,
  icon,
  title,
}) => {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
        {icon}
      </span>
      <div>
        <h2 className="m-0 text-base font-semibold text-foreground">{title}</h2>
        <p className="m-0 mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
};

export const ForumMyCommunitiesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const communities = useForumCommunities();
  const joinedIds = useForumJoinedIds();
  const viewerId = useForumViewerId();
  const setJoined = useForumCommunityStore((state) => state.setJoined);

  const tabParam = searchParams.get('tab');
  const activeTab: MyCommunityTab = tabParam === 'managed' ? 'managed' : 'joined';

  function handleTabChange(value: string) {
    if (value !== 'joined' && value !== 'managed') return;
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === 'joined') next.delete('tab');
        else next.set('tab', value);
        return next;
      },
      { replace: true }
    );
  }

  const joinedCommunities = communities.filter((community) =>
    isForumCommunityJoined(community, joinedIds, viewerId)
  );
  const managedCommunities = communities.filter(
    (community) => getForumCommunityRole(community, viewerId) !== null
  );
  const visibleCommunities = activeTab === 'joined' ? joinedCommunities : managedCommunities;

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4">
        <ForumPageHeading
          id="my-communities-title"
          title="我的社区"
          backFallback={FORUM_COMMUNITIES_PATH}
        />
        <Tabs value={activeTab} onValueChange={handleTabChange} className="gap-0">
          <TabsList variant="line" aria-label="我的社区分类" className="gap-6">
            <TabsTrigger value="joined" className="px-0 text-base">
              已加入
            </TabsTrigger>
            <TabsTrigger value="managed" className="px-0 text-base">
              我管理的
            </TabsTrigger>
          </TabsList>
          <div className="mt-4">
            {visibleCommunities.length > 0 ? (
              <section
                aria-label={activeTab === 'joined' ? '已加入的社区' : '我管理的社区'}
                className="divide-y divide-border"
              >
                {visibleCommunities.map((community) => (
                  <ForumCommunityListItem
                    key={community.id}
                    community={community}
                    mode={activeTab}
                    role={getForumCommunityRole(community, viewerId)}
                    onLeave={
                      activeTab === 'joined'
                        ? () => setJoined(community.id, false, viewerId)
                        : undefined
                    }
                  />
                ))}
              </section>
            ) : activeTab === 'joined' ? (
              <CommunityListEmptyState
                icon={<UsersRound aria-hidden="true" className="size-5" />}
                title="还没有加入社区"
                description="去发现页看看感兴趣的社区，加入后会出现在这里。"
                action={
                  <Link
                    to={FORUM_COMMUNITIES_PATH}
                    className={buttonVariants({ variant: 'outline', size: 'sm' })}
                  >
                    去发现社区
                  </Link>
                }
              />
            ) : (
              <CommunityListEmptyState
                icon={<UserRoundPlus aria-hidden="true" className="size-5" />}
                title="还没有管理的社区"
                description="创建一个属于你的社区，邀请同好一起交流。"
                action={
                  <Link
                    to={FORUM_COMMUNITIES_NEW_PATH}
                    className={buttonVariants({ variant: 'outline', size: 'sm' })}
                  >
                    <Plus aria-hidden="true" />
                    创建社区
                  </Link>
                }
              />
            )}
          </div>
        </Tabs>
      </div>
    </ForumColumn>
  );
};
