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

import { useSession } from '../session/session-context';

export function AccountMenu() {
  const { session, signOut } = useSession();
  if (session.status !== 'authenticated') return null;

  const { nickname, username } = session.user.userInfo;
  const displayName = nickname?.trim() || username;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" className="max-w-56 min-w-0 shrink" />}
        aria-label={`账号菜单，${displayName}`}
      >
        <span className="min-w-0 truncate">{displayName}</span>
        <ChevronDownIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="break-all">{displayName}</DropdownMenuLabel>
          <DropdownMenuItem
            disabled={session.signOut.status === 'pending'}
            onClick={() => void signOut()}
          >
            退出登录
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
