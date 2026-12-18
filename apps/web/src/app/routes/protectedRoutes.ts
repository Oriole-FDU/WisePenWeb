import type { RouteObject } from 'react-router';

import Page from '@/app/page';

import { HOME_PATH } from './paths';

export const protectedRoutes: RouteObject[] = [{ path: HOME_PATH, Component: Page }];
