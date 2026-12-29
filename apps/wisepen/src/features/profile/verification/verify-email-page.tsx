import { useQueryClient } from '@tanstack/react-query';
import { beginBusinessRequest, useSessionCanAct, useSessionStore } from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { isMailLinkSessionChecking, PublicAuthCard, useMailToken } from '@/features/auth';

import { profileApi, refreshActiveProfileAfterVerification } from '../profile-query';
import { emailApiError } from './email-api-error';
import {
  emailReturnTarget,
  readEmailContinuation,
  removeEmailContinuation,
  type ValidateEmailTarget,
} from './email-continuation';

const messages = {
  missing: '认证链接缺少有效凭证。请重新打开原邮件或回个人中心申请新链接。',
  success: '链接已确认。返回后可查看当前账号的认证状态。',
  invalid: '该邮箱不符合教育邮箱认证要求。',
  stateChanged: '链接所属账号的状态已变化，请返回查看。',
  campus: '合作学校的邮箱需要使用校园认证。',
  occupied: '该邮箱已被其他账号绑定。',
  expired: '这个链接已过期或已被使用，请重新申请认证邮件。',
  sendFailed: '邮件发送失败，请重新申请。',
  updateFailed: '认证信息暂时无法更新，请返回查看认证状态。',
  forbidden: '无法使用此链接，请返回查看认证状态。',
  needsVerification: '请返回查看账号的认证状态。',
  unauthorized: '暂时无法完成确认，请重新申请认证邮件。',
  unknown: '暂时无法确认认证结果。请返回查看状态，必要时申请新链接。',
  failed: '无法完成邮箱认证，请重新申请认证邮件。',
};

interface VerifyEmailPageProps {
  fallbackPath: string;
  validateTarget: ValidateEmailTarget;
}

interface VerifyEmailFormProps extends VerifyEmailPageProps {
  token?: string;
  clearToken: () => void;
}

const VerifyEmailForm: React.FC<VerifyEmailFormProps> = ({
  token,
  clearToken,
  fallbackPath,
  validateTarget,
}) => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const canAct = useSessionCanAct();
  const checkingSession = useSessionStore(isMailLinkSessionChecking);
  const currentUserId = useSessionStore((state) =>
    state.access.status === 'authenticated' ? state.access.userId : undefined
  );
  const [saved] = React.useState(readEmailContinuation);
  const submitting = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<keyof typeof messages>();
  const destination = emailReturnTarget(
    location.search,
    saved,
    canAct ? currentUserId : undefined,
    validateTarget,
    fallbackPath
  );

  async function confirm(event: React.MouseEvent<HTMLButtonElement>) {
    const state = useSessionStore.getState();
    if (submitting.current || !token || isMailLinkSessionChecking(state)) return;
    const button = event.currentTarget;
    const { access } = state;
    const scope = access.status === 'authenticated' ? access.scope : undefined;
    submitting.current = true;
    setPending(true);
    clearToken();
    try {
      await profileApi.confirmEmailVerification(token);
      if (scope !== undefined) void refreshActiveProfileAfterVerification(queryClient, scope);
      if (button.isConnected) setResult('success');
    } catch (failure) {
      const error = emailApiError(failure);
      if (button.isConnected) setResult(error === 'cancelled' ? 'unknown' : error);
    } finally {
      submitting.current = false;
      if (button.isConnected) setPending(false);
    }
  }

  function leave(event: React.MouseEvent<HTMLAnchorElement>) {
    const { access } = useSessionStore.getState();
    const latestDestination = emailReturnTarget(
      location.search,
      saved,
      access.status === 'authenticated' && beginBusinessRequest(access.scope)
        ? access.userId
        : undefined,
      validateTarget,
      fallbackPath
    );
    removeEmailContinuation(saved);
    if (latestDestination !== destination) {
      event.preventDefault();
      void navigate(latestDestination);
    }
  }

  const feedback = result ?? (!token && !pending ? 'missing' : undefined);
  return (
    <PublicAuthCard title="确认教育邮箱">
      {(token || pending) && (
        <>
          <p className="text-sm text-muted-foreground">
            确认后将为邮件链接所属的账号完成教育邮箱认证。
          </p>
          <Button
            type="button"
            disabled={pending || checkingSession}
            aria-busy={pending || checkingSession}
            onClick={confirm}
          >
            {pending ? '正在确认…' : '确认认证'}
          </Button>
        </>
      )}
      {feedback && (
        <Alert variant={feedback === 'success' ? 'default' : 'destructive'}>
          <AlertDescription>{messages[feedback]}</AlertDescription>
        </Alert>
      )}
      <Link
        to={destination}
        className="text-sm text-primary underline underline-offset-4"
        onClick={leave}
      >
        返回查看认证状态
      </Link>
    </PublicAuthCard>
  );
};

export const VerifyEmailPage: React.FC<VerifyEmailPageProps> = (props) => {
  const { token, entryKey, clearToken } = useMailToken();
  return <VerifyEmailForm key={entryKey} {...props} token={token} clearToken={clearToken} />;
};
