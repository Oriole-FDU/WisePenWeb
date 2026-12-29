import type { RouteObject } from 'react-router';

import { ForumLayout } from '@/app/layouts/forum-layout';
import {
  FORUM_HOME_PATH,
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

import { NOTIFICATIONS_PATH, PROFILE_PATH, SETTINGS_PATH } from './paths';

export const protectedRoutes: RouteObject[] = [
  {
    element: <ForumLayout />,
    children: [
      {
        path: FORUM_HOME_PATH,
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
