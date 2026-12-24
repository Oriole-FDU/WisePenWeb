import type { RouteObject } from 'react-router';

import { AppLayout } from '@/app/layouts/AppLayout';
import { ForumLayout } from '@/app/layouts/ForumLayout';
import Page from '@/app/page';
import { ForumPage, ForumPostDetailPage, NewPostPage } from '@/features/forum';
import { NotificationsPage } from '@/features/notifications';
import { SettingsPage } from '@/features/settings';

import { FORUM_PATH, HOME_PATH, NOTIFICATIONS_PATH, SETTINGS_PATH } from './paths';

export const protectedRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { path: HOME_PATH, Component: Page },
      { path: SETTINGS_PATH, Component: SettingsPage },
      { path: NOTIFICATIONS_PATH, Component: NotificationsPage },
    ],
  },
  {
    path: FORUM_PATH,
    element: <ForumLayout />,
    children: [
      { index: true, Component: ForumPage },
      { path: 'posts/new', Component: NewPostPage },
      { path: 'posts/:postId', Component: ForumPostDetailPage },
    ],
  },
];
