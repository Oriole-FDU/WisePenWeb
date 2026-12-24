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
import { Bell, Bookmark, FilePenLine, History, House, Plus, UsersRound } from 'lucide-react';
import type * as React from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ProfileMenu } from '@/features/auth';
import { ForumSearch } from '@/features/forum';

import {
  FORUM_COMMUNITIES_PATH,
  FORUM_DRAFTS_PATH,
  FORUM_FAVORITES_PATH,
  FORUM_HISTORY_PATH,
  FORUM_NEW_POST_PATH,
  FORUM_PATH,
  NOTIFICATIONS_PATH,
  PROFILE_PATH,
  SETTINGS_PATH,
} from '../routes/paths';
import { AppFrame } from './AppFrame';

function sidebarDefaultOpen(): boolean {
  if (typeof document === 'undefined') return true;
  return !document.cookie.split('; ').includes('sidebar_state=false');
}

const headerIconButtonClass = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'rounded-full');

export const ForumLayout: React.FC = () => {
  const { pathname } = useLocation();
  const isForumHome = pathname === FORUM_PATH;
  const isCommunities =
    pathname === FORUM_COMMUNITIES_PATH || pathname.startsWith(`${FORUM_COMMUNITIES_PATH}/`);
  const isFavorites = pathname === FORUM_FAVORITES_PATH;
  const isDrafts = pathname === FORUM_DRAFTS_PATH;
  const isHistory = pathname === FORUM_HISTORY_PATH;

  return (
    <TooltipProvider>
      <SidebarProvider className="block" defaultOpen={sidebarDefaultOpen()}>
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
                  <Link to={FORUM_PATH} className="shrink-0 rounded-sm text-lg font-semibold">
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
                    aria-label="通知"
                    title="通知"
                    className={headerIconButtonClass}
                  >
                    <Bell aria-hidden="true" />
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
                <SidebarGroup>
                  <SidebarGroupLabel>导航</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <nav aria-label="论坛导航">
                      <SidebarMenu>
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={<NavLink to={FORUM_PATH} end />}
                            isActive={isForumHome}
                            tooltip="论坛首页"
                          >
                            <House aria-hidden="true" />
                            <span>论坛首页</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            render={<NavLink to={FORUM_COMMUNITIES_PATH} />}
                            isActive={isCommunities}
                            tooltip="社区"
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
                          >
                            <FilePenLine aria-hidden="true" />
                            <span>草稿箱</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      </SidebarMenu>
                    </nav>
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
