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
import { Link, Outlet } from 'react-router';
import { describeAuthError, type SessionState, useSession } from '@/features/auth';

import { HOME_PATH } from '../routes/authRedirect';

export function AppLayout({ session }: { session: Extract<SessionState, { status: 'authenticated' }> }) {
  const { signOut } = useSession();
  const { userInfo } = session.user;
  const displayName = userInfo.nickname?.trim() || userInfo.username;
  const signOutStatus = session.signOut;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b bg-card text-card-foreground">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to={HOME_PATH} className="shrink-0 rounded-sm text-lg font-semibold">
            WisePen
          </Link>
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
                  disabled={signOutStatus.status === 'pending'}
                  onClick={() => void signOut()}
                >
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      {signOutStatus.status === 'pending' && (
        <div role="status" className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 pt-4 text-sm">
          <Spinner aria-hidden="true" />
          正在退出登录…
        </div>
      )}
      {signOutStatus.status === 'error' && (
        <div className="mx-auto w-full max-w-5xl px-4 pt-4">
          <Alert variant="destructive">
            <AlertTitle>未能确认退出</AlertTitle>
            <AlertDescription>{describeAuthError(signOutStatus.error)}</AlertDescription>
            <Button
              className="mt-2 w-fit"
              variant="outline"
              type="button"
              onClick={() => void signOut()}
            >
              重试退出
            </Button>
          </Alert>
        </div>
      )}
      <Outlet />
    </div>
  );
}
