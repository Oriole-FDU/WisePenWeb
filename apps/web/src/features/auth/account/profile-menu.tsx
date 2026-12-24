import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@wisepen/base-components/components/dropdown-menu';
import { LogOut, Settings, UserRound } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

import { canSignOut, useSessionStore } from '../session/session-store';
import { useCurrentUserProfile } from '../session/use-current-user';
import { UserAvatar } from './user-avatar';

interface ProfileMenuProps {
  profileHref: string;
  settingsHref: string;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({ profileHref, settingsHref }) => {
  const profile = useCurrentUserProfile();
  const signOut = useSessionStore((state) => state.signOut);
  const canSignOutNow = useSessionStore(canSignOut);
  const signOutPending = useSessionStore((state) => state.signOutStatus.status === 'pending');
  const label = profile.displayName ?? '用户';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          />
        }
        aria-label={`个人菜单，${label}`}
      >
        <UserAvatar profile={profile} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 p-1.5">
        <div className="flex items-center gap-3 px-2 py-2">
          <UserAvatar profile={profile} />
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-semibold text-foreground">{label}</p>
            {profile.username && (
              <p className="m-0 truncate text-xs text-muted-foreground">@{profile.username}</p>
            )}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to={profileHref} />}>
            <UserRound aria-hidden="true" />
            个人主页
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link to={settingsHref} />}>
            <Settings aria-hidden="true" />
            设置
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={!canSignOutNow || signOutPending}
            onClick={() => void signOut()}
          >
            <LogOut aria-hidden="true" />
            {signOutPending ? '正在退出…' : '退出登录'}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
