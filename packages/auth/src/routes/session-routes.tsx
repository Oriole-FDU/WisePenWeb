import * as React from 'react';
import {
  createPath,
  Outlet,
  parsePath,
  useLocation,
  useNavigate,
  useOutletContext,
} from 'react-router';

import { LoginPage } from '../login/login-page';
import { SessionStatus } from '../session/session-status';
import {
  type AuthenticatedSession,
  useCompleteSessionArrival,
  useSessionAccess,
} from '../session/session-store';
import { useSessionRoute } from '../session/use-session-lifecycle';
import {
  LOGIN_PATH,
  loginPathFor,
  readLoginTarget,
  safeProtectedTarget,
  type SessionRouteConfig,
} from './auth-redirect';

interface ExpiredTarget {
  userId: string;
  path: string;
}

interface SessionRouteContext {
  config: SessionRouteConfig;
  read: () => ExpiredTarget | undefined;
  save: (target?: ExpiredTarget) => void;
}

interface SessionRootProps {
  config: SessionRouteConfig;
}

export const SessionRoot: React.FC<SessionRootProps> = ({ config }) => {
  const saved = React.useRef<ExpiredTarget | undefined>(undefined);
  const context = React.useMemo<SessionRouteContext>(
    () => ({
      config,
      read: () => saved.current,
      save(target) {
        if (!target || saved.current?.userId !== target.userId) saved.current = target;
      },
    }),
    [config]
  );
  useSessionRoute();
  return <Outlet context={context} />;
};

type ReplaceRouteProps =
  { to: string; remember?: ExpiredTarget } | { session: AuthenticatedSession };

const ReplaceRoute: React.FC<ReplaceRouteProps> = (redirect) => {
  const location = useLocation();
  const navigate = useNavigate();
  const returnTarget = useOutletContext<SessionRouteContext>();
  const { homePath } = returnTarget.config;
  const completeArrival = useCompleteSessionArrival();
  const requested = React.useRef('');
  const session = 'session' in redirect ? redirect.session : undefined;
  const to = 'to' in redirect ? redirect.to : undefined;
  const targetToRemember = 'to' in redirect ? redirect.remember : undefined;

  React.useEffect(() => {
    const request = `${location.key}:${to ?? `${session?.userId}:${session?.arrival}`}`;
    if (requested.current === request) return;
    requested.current = request;
    const saved = returnTarget.read();
    const destination =
      to ??
      (session?.arrival === 'resume' && saved?.userId === session.userId ? saved.path : homePath);
    if (session && createPath(location) === createPath(parsePath(destination))) {
      returnTarget.save();
      completeArrival(session);
      return;
    }
    if (!session) returnTarget.save(targetToRemember);
    void navigate(destination, { replace: true });
  }, [completeArrival, homePath, location, navigate, returnTarget, session, targetToRemember, to]);
  return null;
};

export const RequireSession: React.FC = () => {
  const { config } = useOutletContext<SessionRouteContext>();
  const session = useSessionAccess();
  const location = useLocation();
  if (session.status === 'authenticated') {
    return session.arrival === 'regular' ? (
      <Outlet key={session.userId} />
    ) : (
      <ReplaceRoute session={session} />
    );
  }
  if (session.status === 'anonymous') {
    if (session.reason === 'initial') return <ReplaceRoute to={loginPathFor(location, config)} />;
    const remember =
      session.reason === 'expired' && session.resumeUserId
        ? { userId: session.resumeUserId, path: safeProtectedTarget(createPath(location), config) }
        : undefined;
    return <ReplaceRoute to={LOGIN_PATH} remember={remember} />;
  }
  if (session.status === 'login-unconfirmed') return <ReplaceRoute to={LOGIN_PATH} />;
  return <SessionStatus session={session} />;
};

export const LoginRoute: React.FC = () => {
  const session = useSessionAccess();
  const location = useLocation();
  const returnTarget = useOutletContext<SessionRouteContext>();
  const signedOut =
    session.status === 'anonymous' &&
    (session.reason === 'logout' || session.reason === 'credentials-changed');
  React.useEffect(() => {
    if (signedOut) returnTarget.save();
  }, [returnTarget, signedOut]);

  if (session.status === 'authenticated') {
    return session.arrival === 'regular' ? (
      <ReplaceRoute to={readLoginTarget(location.search, returnTarget.config)} />
    ) : (
      <ReplaceRoute session={session} />
    );
  }
  if (
    session.status === 'anonymous' &&
    session.reason !== 'initial' &&
    createPath(location) !== LOGIN_PATH
  ) {
    return <ReplaceRoute to={LOGIN_PATH} />;
  }
  return <LoginPage session={session} links={returnTarget.config.loginLinks} />;
};
