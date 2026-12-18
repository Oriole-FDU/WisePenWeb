import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';
import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { AppLayout } from '@/app/layouts/AppLayout';
import { describeAuthError, LoginPage, SessionProvider, type SessionState, useSession } from '@/features/auth';

import { loginPathFor, readLoginTarget } from './authRedirect';

export function SessionRoot() {
  return (
    <SessionProvider>
      <Outlet />
    </SessionProvider>
  );
}

function ReplaceRoute({ to }: { to: string }) {
  const navigate = useNavigate();
  const requested = useRef('');
  useEffect(() => {
    if (requested.current === to) return;
    requested.current = to;
    void navigate(to, { replace: true });
  }, [navigate, to]);
  return null;
}

function RetryIdentity() {
  const { retry } = useSession();
  return (
    <Button variant="outline" type="button" onClick={() => void retry()}>
      重新读取登录状态
    </Button>
  );
}

function SessionStatus({ session }: { session: Extract<SessionState, { status: 'checking' | 'error' }> }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      {session.status === 'checking' ? (
        <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner aria-hidden="true" />
          正在确认登录状态…
        </div>
      ) : (
        <div className="grid w-full max-w-sm gap-4 rounded-xl border bg-card p-6 text-card-foreground">
          <h1 className="text-xl font-semibold">
            {session.error.kind === 'forbidden' ? '访问受限' : '无法确认登录状态'}
          </h1>
          <Alert variant="destructive">
            <AlertDescription>{describeAuthError(session.error)}</AlertDescription>
          </Alert>
          <RetryIdentity />
        </div>
      )}
    </main>
  );
}

export function RequireSession() {
  const { session } = useSession();
  const location = useLocation();
  if (session.status === 'authenticated') return <AppLayout key={session.user.userId} session={session} />;
  if (session.status === 'anonymous') {
    return <ReplaceRoute to={loginPathFor(location)} />;
  }
  return <SessionStatus session={session} />;
}

export function LoginRoute() {
  const { session } = useSession();
  const { search } = useLocation();

  if (session.status === 'authenticated') return <ReplaceRoute to={readLoginTarget(search)} />;
  if (
    session.status === 'checking' ||
    (session.status === 'error' && !(session.afterLogin && session.error.kind === 'unauthorized'))
  ) {
    return <SessionStatus session={session} />;
  }

  return (
    <LoginPage>
      {session.status === 'error' && (
        <div className="mb-5 grid gap-3">
          <Alert variant="destructive">
            <AlertDescription>{describeAuthError(session.error)}</AlertDescription>
          </Alert>
          <RetryIdentity />
        </div>
      )}
      {session.status === 'anonymous' && session.reason === 'expired' && (
        <Alert className="mb-5">
          <AlertDescription>会话已过期，请重新登录。</AlertDescription>
        </Alert>
      )}
    </LoginPage>
  );
}
