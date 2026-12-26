import { createAppRoutes } from '@wisepen/auth';

import { AppLayout } from '@/app/layouts/AppLayout';
import Page from '@/app/page';

import { NotificationsRoute } from './notificationsRoute';
import { NOTIFICATIONS_ROUTE } from './paths';

export const appRoutes = createAppRoutes({
  homePath: '/',
  protectedRoutes: [
    {
      element: <AppLayout />,
      children: [
        { path: '/', Component: Page },
        { path: NOTIFICATIONS_ROUTE, Component: NotificationsRoute },
      ],
    },
  ],
});
