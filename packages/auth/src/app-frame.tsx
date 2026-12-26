import type * as React from 'react';
import { Outlet } from 'react-router';

import { SignOutFeedback } from './account/sign-out-feedback';
import { IdentityRecoveryFeedback } from './session/session-status';
import { useSessionCanAct } from './session/session-store';

interface AppFrameProps {
  children?: React.ReactNode;
  header: React.ReactNode;
  fitViewport?: boolean;
}

export const AppFrame: React.FC<AppFrameProps> = ({ children, header, fitViewport }) => {
  const canAct = useSessionCanAct();
  return (
    <div className={`flex flex-col ${fitViewport ? 'h-dvh' : 'min-h-dvh'}`}>
      {header}
      <div className="mx-auto grid w-full max-w-5xl shrink-0 gap-3 px-4 pt-4 empty:hidden">
        <IdentityRecoveryFeedback />
        <SignOutFeedback />
      </div>
      <div
        className={`flex flex-1 flex-col bg-white${fitViewport ? ' min-h-0 overflow-hidden' : ''}`}
        inert={!canAct}
      >
        {children ?? <Outlet />}
      </div>
    </div>
  );
};
