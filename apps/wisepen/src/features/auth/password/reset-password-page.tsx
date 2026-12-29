import { ApiError, recheckSessionAfterCredentialWrite, useSessionStore } from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { FieldGroup } from '@wisepen/base-components/components/field';
import * as React from 'react';
import { Link } from 'react-router';

import { resetPassword } from '../apis/password-api';
import { NewPasswordFields, useNewPasswordFields } from './new-password-fields';
import { PublicAuthCard } from './public-auth-card';
import { isMailLinkSessionChecking, useMailToken } from './use-mail-token';

interface ResetPasswordPageProps {
  loginPath: string;
  forgotPath: string;
}

interface ResetPasswordFormProps extends ResetPasswordPageProps {
  token?: string;
  clearToken: () => void;
}

const messages = {
  missing: '重置链接缺少有效凭证。请重新打开原邮件或申请新的链接。',
  expired: '这个链接已过期或已被使用，请重新申请重置邮件。',
  success: '密码已重置。现在可以使用新密码登录。',
  unknown: '暂时无法确认密码是否已重置。请先尝试登录，必要时申请新链接。',
  failed: '无法重置密码，请申请新的重置链接。',
};

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  token,
  clearToken,
  loginPath,
  forgotPath,
}) => {
  const checkingSession = useSessionStore(isMailLinkSessionChecking);
  const submitting = React.useRef(false);
  const newPasswordFields = useNewPasswordFields();
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<keyof typeof messages>();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const state = useSessionStore.getState();
    if (submitting.current || !token || isMailLinkSessionChecking(state)) return;
    const { access } = state;
    const scopeAtStart = access.status === 'authenticated' ? access.scope : undefined;
    const form = event.currentTarget;
    const newPassword = newPasswordFields.validate(form);
    if (!newPassword) return;

    submitting.current = true;
    setPending(true);
    clearToken();
    newPasswordFields.clear(form);
    try {
      await resetPassword(token, newPassword);
      if (scopeAtStart !== undefined) recheckSessionAfterCredentialWrite(scopeAtStart);
      if (form.isConnected) setResult('success');
    } catch (failure) {
      const error = failure instanceof ApiError ? failure : undefined;
      if (error?.code === 3221) {
        if (form.isConnected) setResult('expired');
        return;
      }
      const unknown =
        !error ||
        error.kind === 'timeout' ||
        error.kind === 'network' ||
        error.kind === 'invalid-response' ||
        (error.kind === 'http' && (error.status ?? 500) >= 500);
      if (unknown && scopeAtStart !== undefined) recheckSessionAfterCredentialWrite(scopeAtStart);
      if (form.isConnected) setResult(unknown ? 'unknown' : 'failed');
    } finally {
      submitting.current = false;
      if (form.isConnected) setPending(false);
    }
  }

  const feedback = result ?? (!token && !pending ? 'missing' : undefined);
  return (
    <PublicAuthCard title="重置密码">
      {(token || pending) && (
        <form
          method="post"
          noValidate
          aria-busy={pending}
          onChange={newPasswordFields.revalidate}
          onSubmit={submit}
        >
          <FieldGroup className="gap-4">
            <NewPasswordFields errors={newPasswordFields.errors} disabled={pending} />
            <Button
              type="submit"
              disabled={pending || checkingSession}
              aria-busy={checkingSession || pending}
            >
              {pending ? '正在重置…' : '确认重置密码'}
            </Button>
          </FieldGroup>
        </form>
      )}
      {feedback && (
        <Alert variant={feedback === 'success' ? 'default' : 'destructive'}>
          <AlertDescription>{messages[feedback]}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap gap-4 text-sm text-primary underline-offset-4">
        {feedback && feedback !== 'success' && (
          <Link to={forgotPath} className="underline">
            重新申请
          </Link>
        )}
        <Link to={loginPath} className="underline">
          返回登录
        </Link>
      </div>
    </PublicAuthCard>
  );
};

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = (props) => {
  const { token, entryKey, clearToken } = useMailToken();
  return <ResetPasswordForm key={entryKey} {...props} token={token} clearToken={clearToken} />;
};
