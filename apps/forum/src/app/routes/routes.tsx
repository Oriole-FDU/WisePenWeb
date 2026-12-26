import { createAppRoutes } from '@wisepen/auth';
import { type RouteObject, replace } from 'react-router';

import { FORUM_HOME_PATH } from '@/features/forum';

import { protectedRoutes } from './protectedRoutes';

export const appRoutes: RouteObject[] = [
  { path: '/', loader: () => replace(FORUM_HOME_PATH) },
  ...createAppRoutes({ homePath: FORUM_HOME_PATH, protectedRoutes }),
];
