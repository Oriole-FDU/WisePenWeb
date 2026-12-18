import { Alert, AlertDescription, AlertTitle } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@wisepen/base-components/components/dropdown-menu';
import { Spinner } from '@wisepen/base-components/components/spinner';
import { ChevronDownIcon } from 'lucide-react';

import { describeAuthError } from './authError';
import { useSession } from './session';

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

export function SignOutFeedback() {
  const { session, signOut } = useSession();
  if (session.status !== 'authenticated') return null;

  const status = session.signOut;
  if (status.status === 'pending') {
    return (
      <div role="status" className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 pt-4 text-sm">
        <Spinner aria-hidden="true" />
        正在退出登录…
      </div>
    );
  }
  if (status.status !== 'error') return null;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-4">
      <Alert variant="destructive">
        <AlertTitle>未能确认退出</AlertTitle>
        <AlertDescription>{describeAuthError(status.error)}</AlertDescription>
        <Button className="mt-2 w-fit" variant="outline" type="button" onClick={() => void signOut()}>
          重试退出
        </Button>
      </Alert>
    </div>
  );
}
