import type * as React from 'react';
import { Link, Outlet } from 'react-router';
import { AccountMenu, IdentityRecoveryFeedback, SignOutFeedback, useSessionCanAct } from '@/features/auth';

import { HOME_PATH } from '../routes/paths';

export const AppLayout: React.FC = () => {
  const canAct = useSessionCanAct();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b bg-card text-card-foreground">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to={HOME_PATH} className="shrink-0 rounded-sm text-lg font-semibold">
            WisePen
          </Link>
          <AccountMenu />
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-5xl gap-3 px-4 pt-4 empty:hidden">
        <IdentityRecoveryFeedback />
        <SignOutFeedback />
      </div>
      <div className="flex flex-1 flex-col" inert={!canAct}>
        <Outlet />
      </div>
    </div>
  );
};
