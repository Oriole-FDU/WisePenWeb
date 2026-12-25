import type { RouteObject } from 'react-router';

import { AppLayout } from '@/app/layouts/AppLayout';
import { ForumLayout } from '@/app/layouts/ForumLayout';
import Page from '@/app/page';
import {
  ForumCommunityFeedPage,
  ForumCommunityManagePage,
  ForumCommunityPage,
  ForumCreateCommunityPage,
  ForumDraftsPage,
  ForumFavoritesPage,
  ForumHistoryPage,
  ForumMyCommunitiesPage,
  ForumPage,
  ForumPostDetailPage,
  NewPostPage,
} from '@/features/forum';
import { NotificationsPage } from '@/features/notifications';
import { ProfilePage } from '@/features/profile';
import { SettingsPage } from '@/features/settings';

import { FORUM_PATH, HOME_PATH, NOTIFICATIONS_PATH, PROFILE_PATH, SETTINGS_PATH } from './paths';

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
          {
            path: 'communities',
            children: [
              { index: true, Component: ForumCommunityPage },
              { path: 'mine', Component: ForumMyCommunitiesPage },
              { path: 'new', Component: ForumCreateCommunityPage },
              { path: 'search', Component: ForumCommunityPage },
              { path: ':communitySlug', Component: ForumCommunityFeedPage },
              { path: ':communitySlug/manage', Component: ForumCommunityManagePage },
            ],
          },
          { path: 'drafts', Component: ForumDraftsPage },
          { path: 'favorites', Component: ForumFavoritesPage },
          { path: 'history', Component: ForumHistoryPage },
          { path: 'posts/new', Component: NewPostPage },
          { path: 'posts/:postId', Component: ForumPostDetailPage },
        ],
      },
      { path: PROFILE_PATH, Component: ProfilePage },
      { path: `${PROFILE_PATH}/:username`, Component: ProfilePage },
      { path: SETTINGS_PATH, Component: SettingsPage },
      { path: NOTIFICATIONS_PATH, Component: NotificationsPage },
    ],
  },
];
