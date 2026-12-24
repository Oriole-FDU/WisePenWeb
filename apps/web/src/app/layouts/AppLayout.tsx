import type * as React from 'react';
import { Link } from 'react-router';
import { AccountMenu } from '@/features/auth';

import { HOME_PATH } from '../routes/paths';
import { AppFrame } from './AppFrame';

export const AppLayout: React.FC = () => {
  return (
    <AppFrame
      header={
        <header className="border-b bg-card text-card-foreground">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <Link to={HOME_PATH} className="shrink-0 rounded-sm text-lg font-semibold">
              WisePen
            </Link>
            <AccountMenu />
          </div>
        </header>
      }
    />
  );
};
