import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import * as React from 'react';

import { ForumColumn } from './components/forum-column';
import { ForumCommunityCard } from './components/forum-community-card';
import { ForumPageHeading } from './components/forum-page-heading';
import {
  type ForumCommunity,
  type ForumCommunityCategoryId,
  type ForumCommunityId,
  forumCommunities,
  forumCommunityCategories,
  isForumCommunityCategoryId,
  readJoinedCommunities,
  writeJoinedCommunities,
} from './forum-community';

type CommunityFilter = 'all' | ForumCommunityCategoryId;

const communityFilters: readonly { id: CommunityFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  ...forumCommunityCategories.map((category) => ({ id: category.id, label: category.name })),
];

const recommendedCommunities = forumCommunities.filter((community) => community.featured);

interface CommunitySectionProps {
  communities: readonly ForumCommunity[];
  joinedCommunities: ReadonlySet<ForumCommunityId>;
  headingId: string;
  title: string;
  onJoinedChange: (communityId: ForumCommunityId, joined: boolean) => void;
}

const CommunitySection: React.FC<CommunitySectionProps> = ({
  communities,
  joinedCommunities,
  headingId,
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
        {communities.map((community) => (
          <ForumCommunityCard
            key={community.id}
            community={community}
            joined={joinedCommunities.has(community.id)}
            onJoinedChange={(joined) => onJoinedChange(community.id, joined)}
          />
        ))}
      </div>
    </section>
  );
};

export const ForumCommunityPage: React.FC = () => {
  const [joinedCommunities, setJoinedCommunities] = React.useState<
    ReadonlySet<ForumCommunityId>
  >(() => new Set(readJoinedCommunities()));
  const [selectedFilter, setSelectedFilter] = React.useState<CommunityFilter>('all');

  function handleJoinedChange(communityId: ForumCommunityId, joined: boolean) {
    setJoinedCommunities((current) => {
      const next = new Set(current);
      if (joined) next.add(communityId);
      else next.delete(communityId);
      writeJoinedCommunities([...next]);
      return next;
    });
  }

  function handleFilterChange(values: readonly string[]) {
    const [value] = values;
    if (!value) return;
    if (value === 'all' || isForumCommunityCategoryId(value)) {
      setSelectedFilter(value);
    }
  }

  const visibleCategories =
    selectedFilter === 'all'
      ? forumCommunityCategories
      : forumCommunityCategories.filter((category) => category.id === selectedFilter);

  return (
    <ForumColumn width="wide" className="py-4 sm:py-6">
      <div className="px-4">
        <ForumPageHeading id="community-browse-title" title="浏览社区" />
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
          {selectedFilter === 'all' && (
            <CommunitySection
              headingId="recommended"
              title="为你推荐"
              communities={recommendedCommunities}
              joinedCommunities={joinedCommunities}
              onJoinedChange={handleJoinedChange}
            />
          )}
          {visibleCategories.map((category) => (
            <CommunitySection
              key={category.id}
              headingId={category.id}
              title={category.name}
              communities={forumCommunities.filter(
                (community) => community.categoryId === category.id,
              )}
              joinedCommunities={joinedCommunities}
              onJoinedChange={handleJoinedChange}
            />
          ))}
        </div>
      </div>
    </ForumColumn>
  );
};
