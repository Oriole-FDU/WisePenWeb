import { buttonVariants } from '@wisepen/base-components/components/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import { ArrowRight, FileText, ScrollText, Settings, UsersRound } from 'lucide-react';
import type * as React from 'react';
import { Link, useParams, useSearchParams } from 'react-router';

import { getPublicProfile, UserAvatar } from '@/features/account';

import { ForumCommunityAvatar } from '../components/community/forum-community-avatar';
import { ForumCommunityManageContent } from '../components/community/forum-community-manage-content';
import { ForumCommunityManageRules } from '../components/community/forum-community-manage-rules';
import { ForumCommunityManageSettings } from '../components/community/forum-community-manage-settings';
import { ForumBackButton } from '../components/layout/forum-back-button';
import { ForumColumn } from '../components/layout/forum-column';
import { formatCommunityActivity, getForumCommunityCategory } from '../lib/forum-community';
import { getForumCommunityRole } from '../lib/forum-community-permissions';
import {
  FORUM_COMMUNITIES_PATH,
  type ForumCommunityManageTab,
  forumCommunityPath,
  forumPostPath,
} from '../lib/forum-routes';
import { useForumCommunities } from '../state/forum-community';
import { getForumPostsByCommunity } from '../state/forum-feed';
import { getPostModeration, useForumPostModerationStore } from '../state/forum-moderation';
import { useForumViewerId } from '../state/forum-viewer';
import type { ForumCommunity } from '../types/forum-community';

const manageTabs: readonly { id: ForumCommunityManageTab; label: string }[] = [
  { id: 'overview', label: '概览' },
  { id: 'content', label: '内容' },
  { id: 'rules', label: '规则' },
  { id: 'members', label: '成员' },
  { id: 'settings', label: '设置' },
];

function isManageTab(value: string | null): value is ForumCommunityManageTab {
  return manageTabs.some((tab) => tab.id === value);
}

function roleLabel(role: 'owner' | 'moderator' | null): string {
  return role === 'owner' ? '拥有者' : '版主';
}

interface CommunityOverviewProps {
  community: ForumCommunity;
  onTabChange: (tab: ForumCommunityManageTab) => void;
  role: 'owner' | 'moderator' | null;
}

const CommunityOverview: React.FC<CommunityOverviewProps> = ({ community, onTabChange, role }) => {
  const posts = getForumPostsByCommunity(community.id);
  const moderationEntries = useForumPostModerationStore((state) => state.entries);
  const pendingCount = 0;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="manage-overview-title">
        <h2 id="manage-overview-title" className="m-0 text-base font-semibold text-foreground">
          社区概览
        </h2>
        <dl className="m-0 mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border sm:grid-cols-4">
          <div className="bg-card px-4 py-4">
            <dt className="text-xs text-muted-foreground">成员数</dt>
            <dd className="m-0 mt-1.5 text-xl font-semibold text-foreground tabular-nums">
              {community.memberCount.toLocaleString('zh-CN')}
            </dd>
          </div>
          <div className="bg-card px-4 py-4">
            <dt className="text-xs text-muted-foreground">帖子数</dt>
            <dd className="m-0 mt-1.5 text-xl font-semibold text-foreground tabular-nums">
              {posts.length}
            </dd>
          </div>
          <div className="bg-card px-4 py-4">
            <dt className="text-xs text-muted-foreground">最近活跃</dt>
            <dd className="m-0 mt-1.5 text-xl font-semibold text-foreground">
              {formatCommunityActivity(community.lastActiveAt)}
            </dd>
          </div>
          <div className="bg-card px-4 py-4">
            <dt className="text-xs text-muted-foreground">待处理事项</dt>
            <dd className="m-0 mt-1.5 text-xl font-semibold text-foreground tabular-nums">
              {pendingCount}
            </dd>
          </div>
        </dl>
        <p className="m-0 mt-2 text-xs text-muted-foreground">
          举报队列尚未启用，待处理事项目前为 0。
        </p>
      </section>

      <section aria-labelledby="manage-actions-title">
        <h2 id="manage-actions-title" className="m-0 text-base font-semibold text-foreground">
          常用操作
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTabChange('content')}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <FileText aria-hidden="true" />
            管理内容
          </button>
          <button
            type="button"
            onClick={() => onTabChange('rules')}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ScrollText aria-hidden="true" />
            编辑规则
          </button>
          <button
            type="button"
            onClick={() => onTabChange('members')}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <UsersRound aria-hidden="true" />
            查看成员
          </button>
          {role === 'owner' && (
            <button
              type="button"
              onClick={() => onTabChange('settings')}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Settings aria-hidden="true" />
              社区设置
            </button>
          )}
        </div>
      </section>

      <section aria-labelledby="manage-recent-posts-title">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="manage-recent-posts-title"
            className="m-0 text-base font-semibold text-foreground"
          >
            最近帖子
          </h2>
          {posts.length > 0 && (
            <button
              type="button"
              onClick={() => onTabChange('content')}
              className={buttonVariants({ variant: 'ghost', size: 'xs' })}
            >
              查看全部
              <ArrowRight aria-hidden="true" />
            </button>
          )}
        </div>
        {posts.length > 0 ? (
          <ul className="m-0 mt-3 list-none divide-y divide-border rounded-xl bg-card px-4 p-0 ring-1 ring-foreground/10">
            {posts.slice(0, 3).map((post) => {
              const moderation = getPostModeration(moderationEntries, post.id);
              return (
                <li key={post.id} className="py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={forumPostPath(post.id)}
                      className="min-w-0 truncate text-sm font-medium text-foreground underline-offset-[3px] hover:underline"
                    >
                      {post.title}
                    </Link>
                    {moderation.pinned && (
                      <span className="rounded-full bg-signal-soft px-2 py-0.5 text-[11px] text-signal-ink">
                        已置顶
                      </span>
                    )}
                    {moderation.locked && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                        已锁定
                      </span>
                    )}
                    {moderation.removed && (
                      <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] text-destructive">
                        已移除
                      </span>
                    )}
                  </div>
                  <p className="m-0 mt-1 text-xs text-muted-foreground">
                    {post.publishedAt} · {post.authorUid}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 rounded-xl border border-dashed px-4 py-10 text-center">
            <p className="m-0 text-sm text-muted-foreground">
              这个社区还没有帖子，成员发布后会显示在这里。
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

interface CommunityMembersProps {
  community: ForumCommunity;
}

const CommunityMembers: React.FC<CommunityMembersProps> = ({ community }) => {
  const members = community.memberUids.map((uid) => ({
    uid,
    role:
      uid === community.ownerUid
        ? ('owner' as const)
        : community.moderatorUids.includes(uid)
          ? ('moderator' as const)
          : ('member' as const),
  }));

  return (
    <div>
      <h2 className="m-0 text-base font-semibold text-foreground">社区成员</h2>
      <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
        当前展示已知成员与角色。版主任命、移除和完整成员管理将在后续版本开放。
      </p>
      <section
        aria-label="已知成员"
        className="mt-4 divide-y divide-border rounded-xl bg-card px-4 ring-1 ring-foreground/10"
      >
        {members.map(({ uid, role }) => {
          const profile = getPublicProfile(uid) ?? {
            username: uid,
            displayName: uid,
          };
          return (
            <article key={uid} className="flex items-center gap-3 py-3.5">
              <UserAvatar
                profile={{ displayName: profile.displayName, avatar: profile.avatar }}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-sm font-medium text-foreground">
                  {profile.displayName}
                </p>
                <p className="m-0 truncate text-xs text-muted-foreground">@{uid}</p>
              </div>
              <span
                className={
                  role === 'owner'
                    ? 'rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-neutral-50'
                    : role === 'moderator'
                      ? 'rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground/70'
                      : 'rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground'
                }
              >
                {role === 'owner' ? '拥有者' : role === 'moderator' ? '版主' : '成员'}
              </span>
            </article>
          );
        })}
      </section>
    </div>
  );
};

interface CommunityAccessProblemProps {
  community?: ForumCommunity;
  title: string;
  description: string;
}

const CommunityAccessProblem: React.FC<CommunityAccessProblemProps> = ({
  community,
  title,
  description,
}) => {
  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="mx-4 pb-4">
        <ForumBackButton
          fallbackTo={community ? forumCommunityPath(community.slug) : FORUM_COMMUNITIES_PATH}
        />
      </div>
      <div className="mx-4 rounded-xl border border-dashed px-6 py-12 text-center">
        <h1 className="m-0 text-xl font-semibold text-foreground">{title}</h1>
        <p className="m-0 mt-2 text-sm text-muted-foreground">{description}</p>
        {community && (
          <Link
            to={forumCommunityPath(community.slug)}
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-5' })}
          >
            返回社区主页
          </Link>
        )}
      </div>
    </ForumColumn>
  );
};

export const ForumCommunityManagePage: React.FC = () => {
  const { communitySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const communities = useForumCommunities();
  const viewerId = useForumViewerId();
  const community = communitySlug
    ? communities.find((item) => item.slug === communitySlug)
    : undefined;
  const role = community ? getForumCommunityRole(community, viewerId) : null;
  const tabParam = searchParams.get('tab');
  const activeTab: ForumCommunityManageTab = isManageTab(tabParam) ? tabParam : 'overview';

  function handleTabChange(value: string) {
    if (!isManageTab(value)) return;
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === 'overview') next.delete('tab');
        else next.set('tab', value);
        return next;
      },
      { replace: true }
    );
  }

  if (!community) {
    return (
      <CommunityAccessProblem title="社区不存在" description="这个社区可能已停用，或链接有误。" />
    );
  }

  const canEnterManagement =
    role === 'owner' || (role === 'moderator' && community.status === 'active');

  if (!canEnterManagement) {
    return (
      <CommunityAccessProblem
        community={community}
        title="无法管理这个社区"
        description={
          community.status === 'archived'
            ? '社区已归档，只有拥有者可以进入设置恢复社区。'
            : '只有拥有者或版主可以进入社区管理。'
        }
      />
    );
  }

  const isOwner = role === 'owner';
  const canModerate = community.status === 'active' && role !== null;

  return (
    <ForumColumn width="wide" className="py-4 sm:py-6">
      <div className="px-4 pb-2">
        <ForumBackButton fallbackTo={forumCommunityPath(community.slug)} />
      </div>
      <header className="mx-4 flex flex-wrap items-start justify-between gap-4 pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <ForumCommunityAvatar community={community} size="lg" className="size-11" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="m-0 text-xl font-semibold tracking-tight text-foreground">
                {community.name}
              </h1>
              <span
                className={
                  role === 'owner'
                    ? 'rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-neutral-50'
                    : 'rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground/70'
                }
              >
                {roleLabel(role)}
              </span>
              {community.status === 'archived' && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  已归档
                </span>
              )}
            </div>
            <p className="m-0 mt-1 text-sm text-muted-foreground">
              社区管理 · {getForumCommunityCategory(community.categoryId).name}
            </p>
          </div>
        </div>
        <Link
          to={forumCommunityPath(community.slug)}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          查看社区
        </Link>
      </header>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="gap-0">
        <div className="-mx-4 overflow-x-auto px-4">
          <TabsList
            variant="line"
            aria-label="社区管理分类"
            className="w-max gap-6 border-b border-border pb-1"
          >
            {manageTabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="px-0 text-base">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="overview" className="pt-6 pb-10">
          <CommunityOverview community={community} role={role} onTabChange={handleTabChange} />
        </TabsContent>
        <TabsContent value="content" className="pt-6 pb-10">
          <ForumCommunityManageContent community={community} canModerate={canModerate} />
        </TabsContent>
        <TabsContent value="rules" className="pt-6 pb-10">
          <ForumCommunityManageRules
            key={`${community.id}-rules`}
            community={community}
            canModerate={canModerate}
          />
        </TabsContent>
        <TabsContent value="members" className="pt-6 pb-10">
          <CommunityMembers community={community} />
        </TabsContent>
        <TabsContent value="settings" className="pt-6 pb-10">
          <ForumCommunityManageSettings
            key={`${community.id}-settings`}
            community={community}
            isOwner={isOwner}
          />
        </TabsContent>
      </Tabs>
    </ForumColumn>
  );
};
