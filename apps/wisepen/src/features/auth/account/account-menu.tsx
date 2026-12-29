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
import { Link } from 'react-router';

import { useLanguage } from '@/lib/appearance-preferences';

interface AccountMenuProps {
  accountPath: string;
  appearancePath: string;
}

export const AccountMenu: React.FC<AccountMenuProps> = ({ accountPath, appearancePath }) => {
  const signOut = useSessionStore((state) => state.signOut);
  const canAct = useSessionCanAct();
  const user = useCurrentUser();
  const language = useLanguage();
  const english = language === 'en-US';
  const displayName = user?.nickname?.trim() || user?.username;
  if (!displayName) return null;

  const label = (
    <>
      <span className="min-w-0 truncate">{displayName}</span>
      <ChevronDownIcon aria-hidden="true" />
    </>
  );
  const className = 'max-w-56 min-w-0 shrink';
  const menuName = english ? `Account menu, ${displayName}` : `账号菜单，${displayName}`;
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
      <DropdownMenuContent align="end" lang={language} className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="break-all">{displayName}</DropdownMenuLabel>
          <DropdownMenuItem render={<Link to={accountPath} />}>
            {english ? 'Personal center' : '个人中心'}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link to={appearancePath} />}>
            {english ? 'Appearance' : '外观'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void signOut()}>
            {english ? 'Sign out' : '退出登录'}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
