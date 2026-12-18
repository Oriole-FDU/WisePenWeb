import { useQuery } from '@tanstack/react-query';
import { Button } from '@wisepen/base-components/components/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@wisepen/base-components/components/dropdown-menu';
import { ChevronDownIcon } from 'lucide-react';
import type * as React from 'react';

import { currentUserQuery } from '../session/current-user-query';
import { useSessionCanAct, useSessionStore } from '../session/session-store';

export const AccountMenu: React.FC = () => {
  const userId = useSessionStore((state) => state.access.status === 'authenticated' ? state.access.userId : undefined);
  const signOut = useSessionStore((state) => state.signOut);
  const canAct = useSessionCanAct();
  const { data: displayName } = useQuery({
    ...currentUserQuery,
    enabled: false,
    select: (user) => user.userId === userId ? user.userInfo.nickname?.trim() || user.userInfo.username : undefined,
  });
  if (!displayName) return null;

  const label = (
    <>
      <span className="min-w-0 truncate">{displayName}</span>
      <ChevronDownIcon aria-hidden="true" />
    </>
  );
  const className = 'max-w-56 min-w-0 shrink';
  const menuName = `账号菜单，${displayName}`;
  if (!canAct) {
    return <Button disabled variant="outline" className={className} aria-label={menuName}>{label}</Button>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" className={className} />}
        aria-label={menuName}
      >
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="break-all">{displayName}</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => void signOut()}>退出登录</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
