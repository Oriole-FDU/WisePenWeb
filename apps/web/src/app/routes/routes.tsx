import type * as React from 'react';
import { Link, Outlet, type RouteObject, ScrollRestoration } from 'react-router';

import { HOME_PATH, LOGIN_PATH } from './paths';
import { protectedRoutes } from './protectedRoutes';
import { LoginRoute, RequireSession, SessionRoot } from './sessionRoutes';

interface RouteProblemProps {
  title: string;
}

const RouteProblem: React.FC<RouteProblemProps> = ({ title }) => {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="grid justify-items-center gap-4 text-center">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <Link to={HOME_PATH} className="text-sm text-primary underline underline-offset-4">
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

export const appRoutes: RouteObject[] = [
  {
    element: <RootRoute />,
    errorElement: <RouteProblem title="页面加载失败" />,
    children: [
      {
        element: <SessionRoot />,
        children: [
          { path: LOGIN_PATH, element: <LoginRoute /> },
          {
            element: <RequireSession />,
            children: protectedRoutes,
          },
        ],
      },
      { path: '*', element: <RouteProblem title="找不到页面" /> },
    ],
  },
];
