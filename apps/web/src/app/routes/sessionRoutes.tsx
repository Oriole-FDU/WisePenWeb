import { useEffect, useMemo, useRef } from 'react';
import { createPath, Outlet, parsePath, useLocation, useNavigate, useOutletContext } from 'react-router';
import { AppLayout } from '@/app/layouts/AppLayout';
import {
  type AuthenticatedSession,
  LoginPage,
  SessionStatus,
  useCompleteSessionArrival,
  useSessionAccess,
  useSessionRoute,
} from '@/features/auth';

import { loginPathFor, readLoginTarget, safeProtectedTarget } from './authRedirect';
import { HOME_PATH, LOGIN_PATH } from './paths';

type ExpiredTarget = { userId: string; path: string };
type ReturnTarget = {
  read: () => ExpiredTarget | undefined;
  save: (target?: ExpiredTarget) => void;
};

export function SessionRoot() {
  const saved = useRef<ExpiredTarget | undefined>(undefined);
  const returnTarget = useMemo<ReturnTarget>(() => ({
    read: () => saved.current,
    save(target) {
      if (!target || saved.current?.userId !== target.userId) saved.current = target;
    },
  }), []);
  useSessionRoute();
  return <Outlet context={returnTarget} />;
}

function ReplaceRoute(redirect: { to: string; remember?: ExpiredTarget } | { session: AuthenticatedSession }) {
  const location = useLocation();
  const navigate = useNavigate();
  const returnTarget = useOutletContext<ReturnTarget>();
  const completeArrival = useCompleteSessionArrival();
  const requested = useRef('');
  const session = 'session' in redirect ? redirect.session : undefined;
  const to = 'to' in redirect ? redirect.to : undefined;
  const targetToRemember = 'to' in redirect ? redirect.remember : undefined;

  useEffect(() => {
    const request = `${location.key}:${to ?? `${session?.userId}:${session?.arrival}`}`;
    if (requested.current === request) return;
    requested.current = request;
    const saved = returnTarget.read();
    const destination = to ?? (session?.arrival === 'resume' && saved?.userId === session.userId ? saved.path : HOME_PATH);
    if (session && createPath(location) === createPath(parsePath(destination))) {
      returnTarget.save();
      completeArrival(session);
      return;
    }
    if (!session) returnTarget.save(targetToRemember);
    void navigate(destination, { replace: true });
  }, [completeArrival, location, navigate, returnTarget, session, targetToRemember, to]);
  return null;
}

export function RequireSession() {
  const session = useSessionAccess();
  const location = useLocation();
  if (session.status === 'authenticated') {
    return session.arrival === 'regular' ? <AppLayout key={session.userId} /> : <ReplaceRoute session={session} />;
  }
  if (session.status === 'anonymous') {
    if (session.reason === 'initial') return <ReplaceRoute to={loginPathFor(location)} />;
    const remember = session.reason === 'expired' && session.resumeUserId
      ? { userId: session.resumeUserId, path: safeProtectedTarget(createPath(location)) }
      : undefined;
    return <ReplaceRoute to={LOGIN_PATH} remember={remember} />;
  }
  if (session.status === 'login-unconfirmed') return <ReplaceRoute to={LOGIN_PATH} />;
  return <SessionStatus session={session} />;
}

export function LoginRoute() {
  const session = useSessionAccess();
  const location = useLocation();
  const returnTarget = useOutletContext<ReturnTarget>();
  const signedOut = session.status === 'anonymous' && session.reason === 'logout';
  useEffect(() => {
    if (signedOut) returnTarget.save();
  }, [returnTarget, signedOut]);

  if (session.status === 'authenticated') {
    return session.arrival === 'regular'
      ? <ReplaceRoute to={readLoginTarget(location.search)} />
      : <ReplaceRoute session={session} />;
  }
  if (session.status === 'anonymous' && session.reason !== 'initial' && createPath(location) !== LOGIN_PATH) {
    return <ReplaceRoute to={LOGIN_PATH} />;
  }
  return <LoginPage session={session} />;
}
