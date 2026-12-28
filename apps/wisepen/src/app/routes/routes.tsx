import { createAppRoutes } from '@wisepen/auth';

import { AppLayout } from '@/app/layouts/app-layout';
import Page from '@/app/page';

import { NotificationsRoute } from './notifications-route';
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
