import { AppFrame } from '@wisepen/auth';
import type * as React from 'react';
import { Link, useMatch } from 'react-router';

import { AccountMenu } from '@/features/auth';
import { useLanguage } from '@/lib/appearance-preferences';

import {
  NOTIFICATIONS_ROUTE,
  PROFILE_ACCOUNT_PATH,
  PROFILE_APPEARANCE_PATH,
} from '../routes/paths';
import { NotificationsNavLink } from './notifications-nav-link';

export const AppLayout: React.FC = () => {
  const isNotifications = Boolean(useMatch(NOTIFICATIONS_ROUTE));
  const language = useLanguage();
  return (
    <AppFrame
      fitViewport={isNotifications}
      header={
        <header lang={language} className="shrink-0 border-b bg-card text-card-foreground">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <Link to="/" className="shrink-0 rounded-sm text-lg font-semibold">
              WisePen
            </Link>
            <div className="flex min-w-0 items-center gap-2">
              <NotificationsNavLink />
              <AccountMenu
                accountPath={PROFILE_ACCOUNT_PATH}
                appearancePath={PROFILE_APPEARANCE_PATH}
              />
            </div>
          </div>
        </header>
      }
    />
  );
};
