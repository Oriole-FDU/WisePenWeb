import {
  beginBusinessRequest,
  isSessionScopeCurrent,
  recheckBusinessSession,
  useSessionCanAct,
} from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Field, FieldError, FieldLabel } from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import { normalizeVerificationEmail, type ProfileDetails } from '@wisepen/bff/profile';
import * as React from 'react';

import { useLanguage } from '@/lib/appearance-preferences';

import { profileApi } from '../profile-query';
import { emailApiError } from './email-api-error';
import { saveEmailContinuation, type ValidateEmailTarget } from './email-continuation';

const copy = {
  'zh-CN': {
    title: '教育邮箱认证',
    email: '教育邮箱',
    description: '接收邮件后，打开链接并确认认证。',
    format: '请输入有效的邮箱地址。',
    send: '发送认证邮件',
    pending: '正在发送…',
    refresh: '刷新认证状态',
    refreshing: '正在刷新…',
    refreshed: '已刷新，当前账号仍待认证。',
    refreshFailed: '暂时无法读取认证状态，请稍后刷新。',
    sent: '认证申请已受理，请查收邮件并确认链接。',
    chooseCampus: '使用校园认证',
    invalid: '该邮箱不符合教育邮箱认证要求。',
    stateChanged: '账号状态已变化，请刷新后查看。',
    campus: '合作学校的邮箱需要使用校园认证。',
    occupied: '该邮箱已被其他账号绑定。',
    expired: '凭证已过期，请重新申请。',
    sendFailed: '邮件发送失败，请稍后重试。',
    updateFailed: '认证信息暂时无法更新，请刷新后查看。',
    forbidden: '当前账号没有执行此操作的权限。',
    needsVerification: '请重新确认账号的认证状态。',
    unauthorized: '正在重新确认登录状态。',
    unknown: '暂时无法确认邮件是否已发送。请先查收邮件，再决定是否重试。',
    failed: '申请认证邮件失败，请稍后重试。',
  },
  'en-US': {
    title: 'Education email verification',
    email: 'Education email',
    description: 'Open the link in the email and confirm verification.',
    format: 'Enter a valid email address.',
    send: 'Send verification email',
    pending: 'Sending…',
    refresh: 'Refresh verification status',
    refreshing: 'Refreshing…',
    refreshed: 'Status refreshed. This account is still awaiting verification.',
    refreshFailed: 'The verification status could not be loaded. Try refreshing again.',
    sent: 'Your request was accepted. Check your inbox and confirm the link.',
    chooseCampus: 'Use campus verification',
    invalid: 'This address is ineligible for education email verification.',
    stateChanged: 'The account status changed. Refresh to check it.',
    campus: 'Partner schools require campus verification.',
    occupied: 'Another account is using this email address.',
    expired: 'The verification link expired. Request a new email.',
    sendFailed: 'The email could not be sent. Try again later.',
    updateFailed: 'The verification record could not be updated. Refresh to check its status.',
    forbidden: 'This account does not have permission for this action.',
    needsVerification: 'Check the verification status of this account.',
    unauthorized: 'Checking your sign-in status again.',
    unknown: 'The delivery could not be confirmed. Check your inbox before retrying.',
    failed: 'The verification email request failed. Try again later.',
  },
};

interface EmailVerificationFormProps {
  scope: number;
  userId: string;
  returnTo: string;
  validateTarget: ValidateEmailTarget;
  refreshProfile: () => Promise<ProfileDetails>;
  onChooseCampus?: () => void;
  allowStart?: boolean;
}

type EmailFeedback =
  Exclude<ReturnType<typeof emailApiError>, 'cancelled'> | 'sent' | 'refreshed' | 'refreshFailed';

export const EmailVerificationForm: React.FC<EmailVerificationFormProps> = ({
  scope,
  userId,
  returnTo,
  validateTarget,
  refreshProfile,
  onChooseCampus,
  allowStart = true,
}) => {
  const language = useLanguage();
  const text = copy[language];
  const canAct = useSessionCanAct();
  const id = React.useId();
  const emailInput = React.useRef<HTMLInputElement>(null);
  const busy = React.useRef(false);
  const [pending, setPending] = React.useState<'send' | 'refresh'>();
  const [invalid, setInvalid] = React.useState(false);
  const [feedback, setFeedback] = React.useState<EmailFeedback>();

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allowStart || busy.current) return;
    const snapshot = beginBusinessRequest(scope);
    if (!snapshot) return;
    const form = event.currentTarget;
    const email = normalizeVerificationEmail(String(new FormData(form).get('email') ?? ''));
    setInvalid(!email);
    setFeedback(undefined);
    if (!email) {
      emailInput.current?.focus();
      return;
    }

    busy.current = true;
    setPending('send');
    try {
      await profileApi.initiateEmailVerify(email);
      if (!isSessionScopeCurrent(scope) || !form.isConnected) return;
      saveEmailContinuation(userId, returnTo, validateTarget);
      setFeedback('sent');
    } catch (failure) {
      if (!isSessionScopeCurrent(scope) || !form.isConnected) return;
      const error = emailApiError(failure);
      if (error === 'cancelled') return;
      if (error === 'unauthorized') recheckBusinessSession(snapshot);
      if (error === 'stateChanged') {
        try {
          await refreshProfile();
        } catch {
          // 保留服务端返回的状态提示，允许用户手动刷新。
        }
      }
      if (isSessionScopeCurrent(scope) && form.isConnected) setFeedback(error);
    } finally {
      busy.current = false;
      if (isSessionScopeCurrent(scope) && form.isConnected) setPending(undefined);
    }
  }

  async function refresh(event: React.MouseEvent<HTMLButtonElement>) {
    if (busy.current || !beginBusinessRequest(scope)) return;
    const button = event.currentTarget;
    busy.current = true;
    setPending('refresh');
    setFeedback(undefined);
    try {
      await refreshProfile();
      if (isSessionScopeCurrent(scope) && button.isConnected) setFeedback('refreshed');
    } catch {
      if (isSessionScopeCurrent(scope) && button.isConnected) setFeedback('refreshFailed');
    } finally {
      busy.current = false;
      if (isSessionScopeCurrent(scope) && button.isConnected) setPending(undefined);
    }
  }

  const emailError = invalid
    ? text.format
    : feedback === 'invalid' || feedback === 'occupied'
      ? text[feedback]
      : undefined;
  return (
    <section className="grid gap-3" lang={language} aria-labelledby={`${id}-title`}>
      <h3 className="font-medium text-foreground" id={`${id}-title`}>
        {text.title}
      </h3>
      <p className="text-sm text-muted-foreground" id={`${id}-hint`}>
        {text.description}
      </p>
      <form
        className="grid gap-3"
        method="post"
        noValidate
        aria-busy={Boolean(pending)}
        onSubmit={send}
      >
        <Field data-invalid={Boolean(emailError)}>
          <FieldLabel htmlFor={id}>{text.email}</FieldLabel>
          <Input
            ref={emailInput}
            id={id}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            required
            disabled={!allowStart || !canAct || Boolean(pending)}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? `${id}-hint ${id}-error` : `${id}-hint`}
            onChange={() => {
              setInvalid(false);
              setFeedback(undefined);
            }}
          />
          <FieldError id={`${id}-error`}>{emailError}</FieldError>
        </Field>
        {feedback && feedback !== 'invalid' && feedback !== 'occupied' && (
          <Alert
            variant={feedback === 'sent' || feedback === 'refreshed' ? 'default' : 'destructive'}
          >
            <AlertDescription>{text[feedback]}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!allowStart || !canAct || Boolean(pending)}>
            {pending === 'send' ? text.pending : text.send}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!canAct || Boolean(pending)}
            onClick={refresh}
          >
            {pending === 'refresh' ? text.refreshing : text.refresh}
          </Button>
          {feedback === 'campus' && onChooseCampus && (
            <Button
              type="button"
              variant="outline"
              disabled={!canAct || Boolean(pending)}
              onClick={onChooseCampus}
            >
              {text.chooseCampus}
            </Button>
          )}
        </div>
      </form>
    </section>
  );
};
