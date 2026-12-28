import { createAppRoutes } from '@wisepen/auth';
import { replace, type RouteObject } from 'react-router';

import { FORUM_HOME_PATH } from '@/features/forum';

import { protectedRoutes } from './protected-routes';

export const appRoutes: RouteObject[] = [
  { path: '/', loader: () => replace(FORUM_HOME_PATH) },
  ...createAppRoutes({ homePath: FORUM_HOME_PATH, protectedRoutes }),
];
