import { buttonVariants } from '@wisepen/base-components/components/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@wisepen/base-components/components/input-group';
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
import { Bell, House, Plus, Search } from 'lucide-react';
import type * as React from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { UserAvatar } from '@/features/auth';

import {
  FORUM_NEW_POST_PATH,
  FORUM_PATH,
  NOTIFICATIONS_PATH,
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
                    WisePen
                  </Link>
                </div>
                <search className="pointer-events-none absolute right-36 left-32 flex justify-end md:left-4 md:right-4 md:justify-center">
                  <InputGroup className="pointer-events-auto h-9 w-full max-w-md rounded-full bg-muted/50">
                    <InputGroupAddon>
                      <Search aria-hidden="true" />
                    </InputGroupAddon>
                    <InputGroupInput type="search" name="q" placeholder="搜索" aria-label="搜索" />
                  </InputGroup>
                </search>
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
                  <Link
                    to={SETTINGS_PATH}
                    aria-label="个人设置"
                    title="个人设置"
                    className="inline-flex size-8 shrink-0 rounded-full outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <UserAvatar />
                  </Link>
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
