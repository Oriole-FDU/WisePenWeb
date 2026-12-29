import type * as React from 'react';
import { Link, Outlet, type RouteObject, ScrollRestoration } from 'react-router';

import { LOGIN_PATH, type SessionRouteConfig } from './auth-redirect';
import { LoginRoute, RequireSession, SessionRoot } from './session-routes';

interface RouteProblemProps {
  title: string;
  homePath: string;
}

const RouteProblem: React.FC<RouteProblemProps> = ({ title, homePath }) => {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="grid justify-items-center gap-4 text-center">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <Link to={homePath} className="text-sm text-primary underline underline-offset-4">
          返回首页
        </Link>
      </div>
    </main>
  );
};

const RootRoute: React.FC = () => {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
};

export function createAppRoutes(config: SessionRouteConfig): RouteObject[] {
  return [
    {
      element: <RootRoute />,
      errorElement: <RouteProblem title="页面加载失败" homePath={config.homePath} />,
      children: [
        {
          element: <SessionRoot config={config} />,
          children: [
            { path: LOGIN_PATH, element: <LoginRoute /> },
            ...(config.publicRoutes ?? []),
            {
              element: <RequireSession />,
              children: config.protectedRoutes,
            },
          ],
        },
        { path: '*', element: <RouteProblem title="找不到页面" homePath={config.homePath} /> },
      ],
    },
  ];
}
