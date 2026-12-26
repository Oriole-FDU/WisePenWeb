import { createAppRoutes } from '@wisepen/auth';

import { AppLayout } from '@/app/layouts/AppLayout';
import Page from '@/app/page';

export const appRoutes = createAppRoutes({
  homePath: '/',
  protectedRoutes: [
    {
      element: <AppLayout />,
      children: [{ path: '/', Component: Page }],
    },
  ],
});
