import { AppFrame } from '@wisepen/auth';
import { buttonVariants } from '@wisepen/base-components/components/button';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@wisepen/base-components/components/sidebar';
import { TooltipProvider } from '@wisepen/base-components/components/tooltip';
import { cn } from 'cn';
import {
  Bell,
  Bookmark,
  FilePenLine,
  History,
  House,
  Plus,
  UsersRound,
} from 'lucide-react';
import type * as React from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ProfileMenu } from '@/features/account';
import {
  FORUM_COMMUNITIES_MINE_PATH,
  FORUM_COMMUNITIES_PATH,
  FORUM_HOME_PATH,
  ForumCommunityAvatar,
  ForumSearch,
  forumCommunityPath,
  isForumCommunityJoined,
  useForumCommunities,
  useForumJoinedIds,
  useForumViewerId,
  useRecentCommunitiesStore,
} from '@/features/forum';
import { useUnreadNotificationCount } from '@/features/notifications';

import {
  FORUM_DRAFTS_PATH,
  FORUM_FAVORITES_PATH,
  FORUM_HISTORY_PATH,
  FORUM_NEW_POST_PATH,
  NOTIFICATIONS_PATH,
  PROFILE_PATH,
  SETTINGS_PATH,
} from '../routes/paths';

function sidebarDefaultOpen(): boolean {
  if (typeof document === 'undefined') return true;
  return !document.cookie.split('; ').includes('sidebar_state=false');
}

const headerIconButtonClass = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'rounded-full');
const FORUM_SIDEBAR_WIDTH = '18rem';
const forumSidebarItemClass = 'h-9 gap-2 text-[15px] group-data-[collapsible=icon]:text-sm';

export const ForumLayout: React.FC = () => {
  const { pathname } = useLocation();
  const unreadCount = useUnreadNotificationCount();
  const communities = useForumCommunities();
  const joinedIds = useForumJoinedIds();
  const viewerId = useForumViewerId();
  const recentCommunityIds = useRecentCommunitiesStore((state) => state.communityIds);
  const recentCommunities = recentCommunityIds.flatMap((id) => {
    const community = communities.find((item) => item.id === id || item.slug === id);
    return community ? [community] : [];
  });
  const joinedCommunities = communities
    .filter((community) => isForumCommunityJoined(community, joinedIds, viewerId))
    .slice(0, 5);
  const isForumHome = pathname === FORUM_HOME_PATH;
  const isMyCommunities =
    pathname === FORUM_COMMUNITIES_MINE_PATH ||
    pathname.startsWith(`${FORUM_COMMUNITIES_MINE_PATH}/`);
  const isCommunities =
    !isMyCommunities &&
    (pathname === FORUM_COMMUNITIES_PATH || pathname.startsWith(`${FORUM_COMMUNITIES_PATH}/`));
  const isFavorites = pathname === FORUM_FAVORITES_PATH;
  const isDrafts = pathname === FORUM_DRAFTS_PATH;
  const isHistory = pathname === FORUM_HISTORY_PATH;

  return (
    <TooltipProvider>
      <SidebarProvider
        className="block"
        defaultOpen={sidebarDefaultOpen()}
        style={{ '--sidebar-width': FORUM_SIDEBAR_WIDTH } as React.CSSProperties}
      >
        <AppFrame
          header={
            <header className="sticky top-0 z-20 h-14 border-b bg-card text-card-foreground">
              <div className="relative flex h-full w-full items-center px-4">
                <div className="relative z-10 flex shrink-0 items-center gap-1">
                  <SidebarTrigger
                    className="-ml-1.5"
                    aria-label="展开或收起侧边栏"
                    title="展开或收起侧边栏"
                  />
                  <Link to={FORUM_HOME_PATH} className="shrink-0 rounded-sm text-lg font-semibold">
                    Forum
                  </Link>
                </div>
                <ForumSearch />
                <div className="relative z-10 ml-auto flex shrink-0 items-center gap-2">
                  <Link
                    to={FORUM_NEW_POST_PATH}
                    aria-label="发布帖子"
                    title="发布帖子"
                    className={headerIconButtonClass}
                  >
                    <Plus aria-hidden="true" />
                  </Link>
                  <Link
                    to={NOTIFICATIONS_PATH}
                    aria-label={unreadCount > 0 ? `通知，${unreadCount} 条未读` : '通知'}
                    title={unreadCount > 0 ? `通知，${unreadCount} 条未读` : '通知'}
                    className={cn(headerIconButtonClass, 'relative')}
                  >
                    <Bell aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-signal ring-2 ring-card"
                      />
                    )}
                  </Link>
                  <ProfileMenu
                    profileHref={PROFILE_PATH}
                    settingsHref={SETTINGS_PATH}
                  />
                </div>
              </div>
            </header>
          }
        >
          <div className="flex min-h-0 flex-1">
            <Sidebar collapsible="icon" className="top-14 h-[calc(100svh_-_3.5rem)]">
              <SidebarContent>
                <SidebarGroup className="gap-1 p-4 group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-2">
                  <SidebarGroupLabel className="h-8 px-2 text-sm">导航</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <nav aria-label="论坛导航">
                      <SidebarMenu className="gap-1 group-data-[collapsible=icon]:gap-0">
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={<NavLink to={FORUM_HOME_PATH} end />}
                            isActive={isForumHome}
                            tooltip="首页"
                            className={cn(
                              forumSidebarItemClass,
                              isForumHome && '[&>svg]:text-signal-ink',
                            )}
                          >
                            <House aria-hidden="true" />
                            <span>首页</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={
                              <NavLink to={FORUM_COMMUNITIES_PATH} end={isMyCommunities} />
                            }
                            isActive={isCommunities}
                            tooltip="社区"
                            className={cn(
                              forumSidebarItemClass,
                              isCommunities && '[&>svg]:text-signal-ink',
                            )}
                          >
                            <UsersRound aria-hidden="true" />
                            <span>社区</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={<NavLink to={FORUM_HISTORY_PATH} />}
                            isActive={isHistory}
                            tooltip="最近浏览"
                            className={cn(
                              forumSidebarItemClass,
                              isHistory && '[&>svg]:text-signal-ink',
                            )}
                          >
                            <History aria-hidden="true" />
                            <span>最近浏览</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={<NavLink to={FORUM_FAVORITES_PATH} />}
                            isActive={isFavorites}
                            tooltip="我的收藏"
                            className={cn(
                              forumSidebarItemClass,
                              isFavorites && '[&>svg]:text-signal-ink',
                            )}
                          >
                            <Bookmark aria-hidden="true" />
                            <span>我的收藏</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={<NavLink to={FORUM_DRAFTS_PATH} />}
                            isActive={isDrafts}
                            tooltip="草稿箱"
                            className={cn(
                              forumSidebarItemClass,
                              isDrafts && '[&>svg]:text-signal-ink',
                            )}
                          >
                            <FilePenLine aria-hidden="true" />
                            <span>草稿箱</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      </SidebarMenu>
                    </nav>
                  </SidebarGroupContent>
                </SidebarGroup>
                {recentCommunities.length > 0 && (
                  <SidebarGroup className="gap-1 p-4 pt-2 group-data-[collapsible=icon]:hidden">
                    <SidebarGroupLabel className="h-8 px-2 text-sm">最近访问</SidebarGroupLabel>
                    <SidebarGroupContent>
                      <nav aria-label="最近访问的社区">
                        <SidebarMenu className="gap-1">
                          {recentCommunities.map((community) => (
                            <SidebarMenuItem key={community.id}>
                              <SidebarMenuButton
                                render={<NavLink to={forumCommunityPath(community.slug)} />}
                                className={cn(forumSidebarItemClass, 'text-muted-foreground')}
                              >
                                <ForumCommunityAvatar community={community} size="sm" />
                                <span className="truncate">{community.name}</span>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                          ))}
                        </SidebarMenu>
                      </nav>
                    </SidebarGroupContent>
                  </SidebarGroup>
                )}
                <SidebarGroup className="gap-1 p-4 pt-2 group-data-[collapsible=icon]:hidden">
                  <SidebarGroupLabel className="h-8 w-full justify-between px-2 text-sm">
                    <span>我的社区</span>
                    <Link
                      to={FORUM_COMMUNITIES_MINE_PATH}
                      aria-label="查看全部我的社区"
                      className="rounded-sm text-xs font-normal text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      查看全部
                    </Link>
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    {joinedCommunities.length > 0 ? (
                      <nav aria-label="我的社区">
                        <SidebarMenu className="gap-1">
                          {joinedCommunities.map((community) => (
                            <SidebarMenuItem key={community.id}>
                              <SidebarMenuButton
                                render={<NavLink to={forumCommunityPath(community.slug)} />}
                                className={cn(forumSidebarItemClass, 'text-muted-foreground')}
                              >
                                <ForumCommunityAvatar community={community} size="sm" />
                                <span className="truncate">{community.name}</span>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                          ))}
                        </SidebarMenu>
                      </nav>
                    ) : (
                      <p className="m-0 px-2 py-1 text-xs leading-5 text-muted-foreground">
                        还没有加入社区
                      </p>
                    )}
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
              <SidebarRail aria-label="展开或收起侧边栏" title="展开或收起侧边栏" />
            </Sidebar>
            <SidebarInset className="min-w-0 bg-white">
              <Outlet />
            </SidebarInset>
          </div>
        </AppFrame>
      </SidebarProvider>
    </TooltipProvider>
  );
};
