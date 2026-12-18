import { Alert, AlertDescription, AlertTitle } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';

import { describeAuthError } from '../auth-errors';
import { useSession } from '../session/session-context';

export function SignOutFeedback() {
  const { session, signOut } = useSession();
  if (session.status !== 'authenticated') return null;

  const status = session.signOut;
  if (status.status === 'pending') {
    return (
      <div role="status" className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 pt-4 text-sm">
        <Spinner aria-hidden="true" />
        正在退出登录…
      </div>
    );
  }
  if (status.status !== 'error') return null;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-4">
      <Alert variant="destructive">
        <AlertTitle>未能确认退出</AlertTitle>
        <AlertDescription>{describeAuthError(status.error)}</AlertDescription>
        <Button className="mt-2 w-fit" variant="outline" type="button" onClick={() => void signOut()}>
          重试退出
        </Button>
      </Alert>
    </div>
  );
}
