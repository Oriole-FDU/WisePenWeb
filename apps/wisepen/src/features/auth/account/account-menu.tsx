import { useCurrentUser, useSessionCanAct, useSessionStore } from '@wisepen/auth';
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

export const AccountMenu: React.FC = () => {
  const signOut = useSessionStore((state) => state.signOut);
  const canAct = useSessionCanAct();
  const user = useCurrentUser();
  const displayName = user?.nickname?.trim() || user?.username;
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
    return (
      <Button disabled variant="outline" className={className} aria-label={menuName}>
        {label}
      </Button>
    );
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
