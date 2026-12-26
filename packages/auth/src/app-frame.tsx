import type * as React from 'react';
import { Outlet } from 'react-router';
import { SignOutFeedback } from './account/sign-out-feedback';
import { IdentityRecoveryFeedback } from './session/session-status';
import { useSessionCanAct } from './session/session-store';

interface AppFrameProps {
  children?: React.ReactNode;
  header: React.ReactNode;
}

export const AppFrame: React.FC<AppFrameProps> = ({ children, header }) => {
  const canAct = useSessionCanAct();
  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <div className="mx-auto grid w-full max-w-5xl gap-3 px-4 pt-4 empty:hidden">
        <IdentityRecoveryFeedback />
        <SignOutFeedback />
      </div>
      <div className="flex flex-1 flex-col bg-white" inert={!canAct}>
        {children ?? <Outlet />}
      </div>
    </div>
  );
};
