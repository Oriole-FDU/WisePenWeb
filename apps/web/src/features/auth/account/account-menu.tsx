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

import { useSessionCanAct, useSessionStore } from '../session/session-store';
import { useCurrentUserDisplayName } from '../session/use-current-user';

export const AccountMenu: React.FC = () => {
  const signOut = useSessionStore((state) => state.signOut);
  const canAct = useSessionCanAct();
  const displayName = useCurrentUserDisplayName();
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
