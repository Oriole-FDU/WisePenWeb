import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';

import { describeAuthError } from '../auth-errors';
import { type SessionState, useSession } from './session-context';

export function RetryIdentity() {
  const { retry } = useSession();
  return (
    <Button variant="outline" type="button" onClick={() => void retry()}>
      重新读取登录状态
    </Button>
  );
}

export function SessionStatus({ session }: { session: Extract<SessionState, { status: 'checking' | 'error' }> }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      {session.status === 'checking' ? (
        <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner aria-hidden="true" />
          正在确认登录状态…
        </div>
      ) : (
        <div className="grid w-full max-w-sm gap-4 rounded-xl border bg-card p-6 text-card-foreground">
          <h1 className="text-xl font-semibold">
            {session.error.kind === 'forbidden' ? '访问受限' : '无法确认登录状态'}
          </h1>
          <Alert variant="destructive">
            <AlertDescription>{describeAuthError(session.error)}</AlertDescription>
          </Alert>
          <RetryIdentity />
        </div>
      )}
    </main>
  );
}
