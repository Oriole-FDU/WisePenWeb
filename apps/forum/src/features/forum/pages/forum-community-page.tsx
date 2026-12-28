import { buttonVariants } from '@wisepen/base-components/components/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@wisepen/base-components/components/input-group';
import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import { Plus, Search, X } from 'lucide-react';
import type * as React from 'react';
import { Link, useSearchParams } from 'react-router';

import { ForumCommunityCard } from '../components/community/forum-community-card';
import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { forumCommunityCategories } from '../data/communities';
import { isForumCommunityCategoryId } from '../lib/forum-community';
import { getForumCommunityRole, isForumCommunityJoined } from '../lib/forum-community-permissions';
import { searchForumCommunities } from '../lib/forum-community-search';
import { FORUM_COMMUNITIES_NEW_PATH, forumCommunityCreatePath } from '../lib/forum-routes';
import {
  useForumCommunities,
  useForumCommunityStore,
  useForumJoinedIds,
} from '../state/forum-community';
import { useForumViewerId } from '../state/forum-viewer';
import type { ForumCommunity, ForumCommunityCategoryId } from '../types/forum-community';

type CommunityFilter = 'all' | ForumCommunityCategoryId;

interface CommunitySectionProps {
  communities: readonly ForumCommunity[];
  headingId: string;
  joinedIds: readonly string[];
  viewerId: string;
  title: string;
  onJoinedChange: (communityId: string, joined: boolean) => void;
}

const CommunitySection: React.FC<CommunitySectionProps> = ({
  communities,
  headingId,
  joinedIds,
  viewerId,
  title,
  onJoinedChange,
}) => {
  const titleId = `community-section-${headingId}`;

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <h2 id={titleId} className="m-0 text-base leading-6 font-semibold text-foreground">
        {title}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {communities.map((community) => {
          const role = getForumCommunityRole(community, viewerId);
          return (
            <ForumCommunityCard
              key={community.id}
              community={community}
              joined={isForumCommunityJoined(community, joinedIds, viewerId)}
              role={role}
              onJoinedChange={(joined) => onJoinedChange(community.id, joined)}
            />
          );
        })}
      </div>
    </section>
  );
};

export const ForumCommunityPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const communities = useForumCommunities();
  const joinedIds = useForumJoinedIds();
  const viewerId = useForumViewerId();
  const setJoined = useForumCommunityStore((state) => state.setJoined);
  const rawQuery = searchParams.get('q') ?? '';
  const query = rawQuery.trim();
  const categoryParam = searchParams.get('category');
  const selectedFilter: CommunityFilter =
    categoryParam && isForumCommunityCategoryId(categoryParam) ? categoryParam : 'all';

  function setSearchParam(key: 'q' | 'category', value: string) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  }

  function handleJoinedChange(communityId: string, joined: boolean) {
    setJoined(communityId, joined, viewerId);
  }

  function handleFilterChange(values: readonly string[]) {
    const [value] = values;
    if (!value) return;
    if (value === 'all' || isForumCommunityCategoryId(value)) {
      setSearchParam('category', value === 'all' ? '' : value);
    }
  }

  const activeCommunities = communities.filter((community) => community.status === 'active');
  const recommendedCommunities = activeCommunities.filter((community) => community.featured);
  const activeCategoryIds = new Set(activeCommunities.map((community) => community.categoryId));
  const filterCategories = forumCommunityCategories.filter((category) =>
    activeCategoryIds.has(category.id)
  );
  const communityFilters: readonly { id: CommunityFilter; label: string }[] = [
    { id: 'all', label: '全部' },
    ...filterCategories.map((category) => ({ id: category.id, label: category.name })),
  ];
  const searchResults = query
    ? searchForumCommunities(activeCommunities, query).filter(
        ({ community }) => selectedFilter === 'all' || community.categoryId === selectedFilter
      )
    : [];
  const selectedCategory =
    selectedFilter === 'all'
      ? undefined
      : forumCommunityCategories.find((category) => category.id === selectedFilter);
  const visibleCategories =
    selectedFilter === 'all' ? filterCategories : selectedCategory ? [selectedCategory] : [];

  return (
    <ForumColumn width="wide" className="py-4 sm:py-6">
      <div className="px-4">
        <ForumPageHeading
          id="community-browse-title"
          title="发现社区"
          actions={
            <Link to={FORUM_COMMUNITIES_NEW_PATH} className={buttonVariants({ size: 'sm' })}>
              <Plus aria-hidden="true" />
              创建社区
            </Link>
          }
        />
        <div className="pb-4">
          <InputGroup className="h-10 w-full bg-card sm:max-w-xl">
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={rawQuery}
              placeholder="搜索名称、链接标识、简介或标签"
              aria-label="搜索社区"
              autoComplete="off"
              className="[&::-webkit-search-cancel-button]:hidden [&::-ms-clear]:hidden"
              onChange={(event) => setSearchParam('q', event.target.value)}
            />
            {rawQuery && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="清空搜索内容"
                  title="清空搜索内容"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => setSearchParam('q', '')}
                >
                  <X aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        </div>
        <ToggleGroup
          value={[selectedFilter]}
          onValueChange={handleFilterChange}
          variant="outline"
          aria-label="按分类浏览社区"
          className="flex-wrap gap-2"
        >
          {communityFilters.map((filter) => (
            <ToggleGroupItem
              key={filter.id}
              value={filter.id}
              className="rounded-full bg-background px-3 text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              {filter.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="mt-6 flex flex-col gap-6">
          {query ? (
            searchResults.length > 0 ? (
              <section aria-labelledby="community-search-results-title">
                <div className="flex items-baseline justify-between gap-3">
                  <h2
                    id="community-search-results-title"
                    className="m-0 text-base leading-6 font-semibold text-foreground"
                  >
                    搜索结果
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {searchResults.length} 个社区
                  </span>
                </div>
                <div className="mt-2 divide-y divide-border">
                  {searchResults.map(({ community }) => (
                    <ForumCommunityCard
                      key={community.id}
                      variant="row"
                      community={community}
                      joined={isForumCommunityJoined(community, joinedIds, viewerId)}
                      role={getForumCommunityRole(community, viewerId)}
                      onJoinedChange={(joined) => handleJoinedChange(community.id, joined)}
                    />
                  ))}
                </div>
              </section>
            ) : (
              <div className="flex flex-col items-center gap-4 border-t py-16 text-center">
                <p className="m-0 text-base font-medium text-foreground">没有找到相关社区</p>
                <Link
                  to={forumCommunityCreatePath(query)}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <Plus aria-hidden="true" />
                  创建社区
                </Link>
              </div>
            )
          ) : (
            <>
              {selectedFilter === 'all' && recommendedCommunities.length > 0 && (
                <CommunitySection
                  headingId="recommended"
                  title="为你推荐"
                  communities={recommendedCommunities}
                  joinedIds={joinedIds}
                  viewerId={viewerId}
                  onJoinedChange={handleJoinedChange}
                />
              )}
              {visibleCategories.map((category) => {
                const categoryCommunities = activeCommunities.filter(
                  (community) => community.categoryId === category.id
                );
                if (categoryCommunities.length === 0) return null;
                return (
                  <CommunitySection
                    key={category.id}
                    headingId={category.id}
                    title={category.name}
                    communities={categoryCommunities}
                    joinedIds={joinedIds}
                    viewerId={viewerId}
                    onJoinedChange={handleJoinedChange}
                  />
                );
              })}
            </>
          )}
        </div>
      </div>
    </ForumColumn>
  );
};
