import { Alert, AlertDescription, AlertTitle } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';
import type * as React from 'react';

import { describeAuthError } from '../auth-errors';
import { canSignOut, useSessionStore } from '../session/session-store';

interface SignOutFeedbackProps {
  switchAccount?: boolean;
}

export const SignOutFeedback: React.FC<SignOutFeedbackProps> = ({ switchAccount = false }) => {
  const signOut = useSessionStore((state) => state.signOut);
  const status = useSessionStore((state) => state.signOutStatus);
  const canRetry = useSessionStore(canSignOut);
  if (status.status === 'pending') {
    return (
      <div role="status" className="flex items-center gap-2 text-sm">
        <Spinner aria-hidden="true" />
        正在退出登录…
      </div>
    );
  }
  if (status.status !== 'error') {
    return switchAccount ? (
      <Button variant="outline" type="button" disabled={!canRetry} onClick={() => void signOut()}>
        退出并切换账号
      </Button>
    ) : null;
  }

  return (
    <Alert variant="destructive">
      <AlertTitle>未能确认退出</AlertTitle>
      <AlertDescription>
        {describeAuthError(status.error)}
        {status.result === 'unconfirmed' && <p>请先重新读取登录状态。</p>}
      </AlertDescription>
      <Button
        className="mt-2 w-fit"
        variant="outline"
        type="button"
        disabled={!canRetry}
        onClick={() => void signOut()}
      >
        重试退出
      </Button>
    </Alert>
  );
};
