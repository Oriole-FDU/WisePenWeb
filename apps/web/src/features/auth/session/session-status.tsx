import { useIsFetching } from '@tanstack/react-query';
import { Alert, AlertDescription, AlertTitle } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';

import { SignOutFeedback } from '../account/sign-out-feedback';
import { describeAuthError } from '../auth-errors';
import { currentUserFilter } from './current-user-query';
import { type SessionAccess, useSessionStore } from './session-store';

export function RetryIdentity() {
  const retryIdentity = useSessionStore((state) => state.retryIdentity);
  const writing = useSessionStore((state) => state.signingIn || state.signOutStatus.status === 'pending');
  const reading = useIsFetching(currentUserFilter) > 0;
  return (
    <Button variant="outline" type="button" disabled={reading || writing} onClick={() => void retryIdentity()}>
      重新读取登录状态
    </Button>
  );
}

function CheckingIdentity() {
  return (
    <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner aria-hidden="true" />
      正在确认登录状态…
    </div>
  );
}

export function IdentityRecoveryFeedback() {
  const recovery = useSessionStore((state) => state.access.status === 'authenticated' ? state.access.recovery : undefined);
  if (!recovery) return null;
  if (recovery.status === 'checking') return <CheckingIdentity />;
  return (
    <Alert variant="destructive">
      <AlertTitle>暂时无法确认登录状态</AlertTitle>
      <AlertDescription>{describeAuthError(recovery.error)}</AlertDescription>
      <RetryIdentity />
    </Alert>
  );
}

export function SessionStatus({ session }: { session: Extract<SessionAccess, { status: 'checking' | 'error' | 'restricted' }> }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      {session.status === 'checking' ? (
        <CheckingIdentity />
      ) : (
        <div className="grid w-full max-w-sm gap-4 rounded-xl border bg-card p-6 text-card-foreground">
          <h1 className="text-xl font-semibold">
            {session.status === 'restricted' ? '访问受限' : '无法确认登录状态'}
          </h1>
          <Alert variant="destructive">
            <AlertDescription>{describeAuthError(session.error)}</AlertDescription>
          </Alert>
          <RetryIdentity />
          <SignOutFeedback switchAccount={session.status === 'restricted'} />
        </div>
      )}
    </main>
  );
}
