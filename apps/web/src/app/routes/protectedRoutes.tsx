import type { RouteObject } from 'react-router';

import { AppLayout } from '@/app/layouts/AppLayout';
import { ForumLayout } from '@/app/layouts/ForumLayout';
import Page from '@/app/page';
import {
  ForumDraftsPage,
  ForumFavoritesPage,
  ForumHistoryPage,
  ForumPage,
  ForumPostDetailPage,
  NewPostPage,
} from '@/features/forum';
import { NotificationsPage } from '@/features/notifications';
import { SettingsPage } from '@/features/settings';

import { FORUM_PATH, HOME_PATH, NOTIFICATIONS_PATH, SETTINGS_PATH } from './paths';

export const protectedRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [{ path: HOME_PATH, Component: Page }],
  },
  {
    element: <ForumLayout />,
    children: [
      {
        path: FORUM_PATH,
        children: [
          { index: true, Component: ForumPage },
          { path: 'drafts', Component: ForumDraftsPage },
          { path: 'favorites', Component: ForumFavoritesPage },
          { path: 'history', Component: ForumHistoryPage },
          { path: 'posts/new', Component: NewPostPage },
          { path: 'posts/:postId', Component: ForumPostDetailPage },
        ],
      },
      { path: SETTINGS_PATH, Component: SettingsPage },
      { path: NOTIFICATIONS_PATH, Component: NotificationsPage },
    ],
  },
];
