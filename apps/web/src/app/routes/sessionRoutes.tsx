import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { AppLayout } from '@/app/layouts/AppLayout';
import { LoginPage, SessionProvider, SessionStatus, useSession } from '@/features/auth';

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
  return <LoginPage />;
}
