import { createAppRoutes, safeProtectedTarget, useSessionScope } from '@wisepen/auth';
import type * as React from 'react';
import {
  createPath,
  Link,
  matchPath,
  Navigate,
  Outlet,
  parsePath,
  type RouteObject,
  useLocation,
  useNavigate,
} from 'react-router';

import { AppLayout } from '@/app/layouts/app-layout';
import Page from '@/app/page';
import { ForgotPasswordPage, RegisterPage, ResetPasswordPage } from '@/features/auth';
import {
  AppearancePage,
  BindingOnboardingPage,
  ProfilePage,
  VerifyEmailPage,
} from '@/features/profile';
import { useMainTheme } from '@/lib/appearance-preferences';

import { NotificationsRoute } from './notifications-route';
import {
  BINDING_PATH,
  FORGOT_PASSWORD_PATH,
  LOGIN_PATH,
  NOTIFICATIONS_ROUTE,
  PROFILE_ACCOUNT_PATH,
  PROFILE_APPEARANCE_PATH,
  PROFILE_PATH,
  REGISTER_PATH,
  RESET_PASSWORD_PATH,
  VERIFY_EMAIL_PATH,
} from './paths';

const ProfileAlias: React.FC = () => {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: PROFILE_ACCOUNT_PATH, search, hash }} replace />;
};

const AccountRoute: React.FC = () => {
  const scope = useSessionScope();
  const location = useLocation();
  if (scope === undefined) return null;
  return (
    <ProfilePage
      key={scope}
      scope={scope}
      appearancePath={PROFILE_APPEARANCE_PATH}
      returnTo={validateTarget(createPath(location)) ?? PROFILE_ACCOUNT_PATH}
      validateTarget={validateTarget}
    />
  );
};

const RegistrationRoute: React.FC = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const target = readTarget(search);
  return (
    <RegisterPage
      loginPath={withTarget(LOGIN_PATH, target)}
      onRegistered={() => void navigate(withTarget(BINDING_PATH, target), { replace: true })}
    />
  );
};

const BindingRoute: React.FC = () => {
  const scope = useSessionScope();
  const { search } = useLocation();
  if (scope === undefined) return null;
  const target = readTarget(search);
  return (
    <BindingOnboardingPage
      key={scope}
      scope={scope}
      destination={target ?? PROFILE_ACCOUNT_PATH}
      returnTo={withTarget(BINDING_PATH, target)}
      validateTarget={validateTarget}
    />
  );
};

const LoginLinks: React.FC = () => {
  const { search } = useLocation();
  const target = readTarget(search);
  return (
    <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
      <Link to={FORGOT_PASSWORD_PATH} className="text-primary underline underline-offset-4">
        找回密码
      </Link>
      <Link
        to={withTarget(REGISTER_PATH, target)}
        className="text-primary underline underline-offset-4"
      >
        注册账号
      </Link>
    </div>
  );
};

const ThemeRoot: React.FC = () => {
  useMainTheme();
  return <Outlet />;
};

const protectedRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { path: '/', Component: Page },
      { path: NOTIFICATIONS_ROUTE, Component: NotificationsRoute },
      { path: PROFILE_PATH, Component: ProfileAlias },
      { path: PROFILE_ACCOUNT_PATH, Component: AccountRoute },
      {
        path: PROFILE_APPEARANCE_PATH,
        element: <AppearancePage accountPath={PROFILE_ACCOUNT_PATH} />,
      },
      { path: BINDING_PATH, Component: BindingRoute },
    ],
  },
];

function validateTarget(target: string): string | undefined {
  const safe = safeProtectedTarget(target, { homePath: PROFILE_ACCOUNT_PATH, protectedRoutes });
  if (safe !== target || /[?&#]token(?:[=&#]|$)/i.test(decodeURIComponent(safe))) return;
  return safe;
}

function readTarget(search: string): string | undefined {
  const targets = new URLSearchParams(search).getAll('redirect');
  if (targets.length !== 1) return;
  const safe = validateTarget(targets[0]);
  if (!safe) return;
  const { pathname = '' } = parsePath(safe);
  if (!matchPath(BINDING_PATH, decodeURIComponent(pathname))) return safe;
}

function withTarget(path: string, target?: string) {
  return target ? `${path}?${new URLSearchParams({ redirect: target })}` : path;
}

export const appRoutes: RouteObject[] = [
  {
    Component: ThemeRoot,
    children: createAppRoutes({
      homePath: '/',
      protectedRoutes,
      loginLinks: <LoginLinks />,
      publicRoutes: [
        { path: REGISTER_PATH, Component: RegistrationRoute },
        { path: FORGOT_PASSWORD_PATH, element: <ForgotPasswordPage loginPath={LOGIN_PATH} /> },
        {
          path: RESET_PASSWORD_PATH,
          element: <ResetPasswordPage loginPath={LOGIN_PATH} forgotPath={FORGOT_PASSWORD_PATH} />,
        },
        {
          path: VERIFY_EMAIL_PATH,
          element: (
            <VerifyEmailPage fallbackPath={PROFILE_ACCOUNT_PATH} validateTarget={validateTarget} />
          ),
        },
      ],
    }),
  },
];
