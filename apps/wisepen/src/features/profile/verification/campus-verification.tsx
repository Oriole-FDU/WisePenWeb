import {
  ApiError,
  beginBusinessRequest,
  isSessionScopeCurrent,
  recheckBusinessSession,
  useSessionCanAct,
  useSessionStore,
} from '@wisepen/auth';
import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import type { CampusTask, ProfileDetails } from '@wisepen/bff/profile';
import * as React from 'react';

import { useLanguage } from '@/lib/appearance-preferences';

import { profileApi } from '../profile-query';
import {
  type CampusAttempt,
  type CampusProgress,
  campusTaskLifetime,
  classifyCampusProfile,
  pollCampusVerification,
} from './campus-task';

const copy = {
  account: ['UIS 账号', 'UIS account'],
  password: ['UIS 密码', 'UIS password'],
  accountRequired: ['请输入 UIS 账号。', 'Enter your UIS account.'],
  passwordRequired: ['请输入 UIS 密码。', 'Enter your UIS password.'],
  start: ['开始复旦校园认证', 'Start Fudan verification'],
  starting: ['正在发起校园认证…', 'Starting campus verification…'],
  queued: ['校园认证任务正在排队…', 'Campus verification is queued…'],
  pending: ['正在检查校园认证结果…', 'Checking campus verification…'],
  scan: [
    '请使用复旦 UIS 要求的应用扫码，页面将继续检查认证结果。',
    'Scan the code with the app required by Fudan UIS. This page will keep checking.',
  ],
  qr: ['复旦 UIS 扫码二维码', 'Fudan UIS verification QR code'],
  checking: ['正在读取账号资料…', 'Checking your account details…'],
  stop: ['停止等待', 'Stop waiting'],
  stopped: [
    '已停止等待。服务端任务可能仍在运行。',
    'Stopped waiting. The task may still be running on the server.',
  ],
  failed: [
    '校园认证失败。请核对 UIS 账号，或稍后重试。',
    'Campus verification failed. Check your UIS account or try again later.',
  ],
  expired: [
    '校园认证任务已过期，请重新发起。',
    'This campus verification task has expired. Start a new task to try again.',
  ],
  unsupported: [
    '复旦 UIS 返回了无法显示的二维码或暂不支持的认证步骤。',
    'Fudan UIS returned an unreadable QR code or an unsupported verification step.',
  ],
  mismatch: [
    '校园认证任务与当前账号不匹配，已停止等待。',
    'Stopped waiting because the task does not match the current account.',
  ],
  providerMissing: [
    '当前服务未启用复旦校园认证。',
    'Fudan campus verification is unavailable on this service.',
  ],
  extensionError: [
    '校园认证服务暂时无法受理，请稍后重试。',
    'The campus verification service could not start the task. Try again later.',
  ],
  taskError: [
    '校园认证失败或任务已过期，请重新发起。',
    'Campus verification failed or the task expired. Start a new task to try again.',
  ],
  occupied: ['此学工号已绑定其他账号。', 'This campus ID is already linked to another account.'],
  forbidden: [
    '当前账号无权发起校园认证。',
    'This account does not have permission for campus verification.',
  ],
  changed: [
    '账号认证状态已变化，请查看最新资料。',
    'Your verification status has changed. Check your account details.',
  ],
  refreshNeeded: [
    '暂时无法确认校园认证结果，请重新读取账号资料。',
    'Campus verification could not be confirmed. Reload your account details.',
  ],
  initiationUnknown: [
    '暂时无法确认任务是否已受理。账号仍待认证，请稍后再试。',
    'The task may have started. Your account is still unverified. Try again later.',
  ],
  resume: ['继续检查原任务', 'Resume checking this task'],
  resumeReady: [
    '账号仍待认证。可以继续检查原任务。',
    'Your account is still unverified. You can resume checking the same task.',
  ],
  refresh: ['重新读取账号资料', 'Reload account details'],
  verified: [
    '账号资料已确认复旦校园认证。',
    'Your account details confirm Fudan campus verification.',
  ],
} as const;

type CampusMessage = keyof typeof copy;
type ReadReason = 'success' | 'uncertain' | 'changed';
type CampusView =
  | { status: 'ready'; message?: CampusMessage }
  | { status: 'starting' | 'checking' | 'verified' | 'changed' }
  | CampusProgress
  | { status: 'read-again'; reason: ReadReason; attempt?: CampusAttempt }
  | { status: 'resume'; attempt: CampusAttempt };

interface CampusVerificationProps {
  scope: number;
  userId: string;
  allowStart?: boolean;
  refreshProfile: () => Promise<ProfileDetails>;
}

const knownErrors = new Map<number, CampusMessage>([
  [3142, 'providerMissing'],
  [3153, 'extensionError'],
  [3154, 'taskError'],
  [3322, 'occupied'],
  [3344, 'failed'],
  [1221, 'forbidden'],
  [1231, 'forbidden'],
]);

function checkingIdentity(scope: number) {
  const { access } = useSessionStore.getState();
  return (
    access.status === 'authenticated' &&
    access.scope === scope &&
    access.recovery?.status === 'checking'
  );
}

function messageFor(view: CampusView): CampusMessage | undefined {
  switch (view.status) {
    case 'ready':
      return view.message;
    case 'resume':
      return 'resumeReady';
    case 'read-again':
      return 'refreshNeeded';
    default:
      return view.status;
  }
}

export const CampusVerification: React.FC<CampusVerificationProps> = ({
  scope,
  userId,
  allowStart = true,
  refreshProfile,
}) => {
  const language = useLanguage();
  const text = (key: CampusMessage) => copy[key][language === 'en-US' ? 1 : 0];
  const canAct = useSessionCanAct();
  const [view, setView] = React.useState<CampusView>({ status: 'ready' });
  const [invalidField, setInvalidField] = React.useState<'account' | 'password'>();
  const operation = React.useRef<AbortController | null>(null);
  const statusRef = React.useRef<HTMLOutputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const id = React.useId();
  const qr = view.status === 'scan' ? view.qr : null;

  React.useEffect(() => {
    const unsubscribe = useSessionStore.subscribe(() => {
      if (checkingIdentity(scope) || beginBusinessRequest(scope)) return;
      operation.current?.abort();
      operation.current = null;
      formRef.current?.reset();
      setInvalidField(undefined);
      setView({ status: 'ready' });
    });
    return () => {
      unsubscribe();
      operation.current?.abort();
      operation.current = null;
    };
  }, [scope]);

  React.useEffect(() => {
    if (qr?.expiresAt == null) return;
    const timer = setTimeout(
      () => {
        setView((current) =>
          current.status === 'scan' && current.qr === qr ? { status: 'pending' } : current
        );
      },
      Math.max(0, qr.expiresAt - Date.now())
    );
    return () => clearTimeout(timer);
  }, [qr]);

  function startOperation() {
    if (operation.current || !beginBusinessRequest(scope)) return;
    const controller = new AbortController();
    operation.current = controller;
    statusRef.current?.focus();
    return controller;
  }

  function isCurrent(controller: AbortController) {
    return (
      operation.current === controller && !controller.signal.aborted && isSessionScopeCurrent(scope)
    );
  }

  function finish(controller: AbortController, next: CampusView) {
    if (!isCurrent(controller)) return;
    operation.current = null;
    setView(next);
  }

  function stop(message: CampusMessage = 'stopped') {
    operation.current?.abort();
    operation.current = null;
    setView({ status: 'ready', message });
    statusRef.current?.focus();
  }

  async function inSession<T>(controller: AbortController, run: () => Promise<T>): Promise<T> {
    const request = beginBusinessRequest(scope);
    if (!request || !isCurrent(controller)) throw new ApiError('cancelled');
    try {
      const result = await run();
      if (!isCurrent(controller)) throw new ApiError('cancelled');
      return result;
    } catch (error) {
      if (isCurrent(controller) && error instanceof ApiError && error.kind === 'unauthorized') {
        recheckBusinessSession(request);
      }
      throw error;
    }
  }

  async function readResult(
    controller: AbortController,
    reason: ReadReason,
    attempt?: CampusAttempt
  ) {
    if (!isCurrent(controller)) return;
    setView({ status: 'checking' });
    try {
      const profile = await refreshProfile();
      const result = classifyCampusProfile(profile, userId);
      if (result === 'verified') {
        finish(controller, { status: 'verified' });
      } else if (result === 'changed') {
        finish(controller, { status: 'changed' });
      } else if (result === 'pending' && reason === 'uncertain') {
        finish(
          controller,
          attempt && attempt.expiresAt > Date.now()
            ? { status: 'resume', attempt }
            : { status: 'ready', message: attempt ? 'expired' : 'initiationUnknown' }
        );
      } else {
        finish(controller, { status: 'read-again', reason, attempt });
      }
    } catch {
      finish(controller, { status: 'read-again', reason, attempt });
    }
  }

  function onFailure(controller: AbortController, error: unknown, attempt?: CampusAttempt) {
    if (!isCurrent(controller)) return;
    if (error instanceof ApiError) {
      if (error.kind === 'cancelled' || error.kind === 'unauthorized') {
        finish(controller, { status: 'ready' });
        return;
      }
      if (error.code === 3314 || error.code === 1222 || error.code === 3311) {
        void readResult(controller, 'changed');
        return;
      }
      const message = knownErrors.get(error.code ?? 0);
      if (message) {
        finish(controller, { status: 'ready', message });
        return;
      }
      if (
        error.kind === 'timeout' ||
        error.kind === 'network' ||
        error.kind === 'invalid-response' ||
        (error.status ?? 0) >= 500
      ) {
        void readResult(controller, 'uncertain', attempt);
        return;
      }
    }
    finish(controller, {
      status: 'ready',
      message: error instanceof ApiError && error.kind === 'forbidden' ? 'forbidden' : 'failed',
    });
  }

  async function followTask(
    controller: AbortController,
    attempt: CampusAttempt,
    initial?: CampusTask
  ) {
    if (!isCurrent(controller)) return;
    setView({ status: 'pending' });
    try {
      const outcome = await pollCampusVerification({
        attempt,
        userId,
        initial,
        signal: controller.signal,
        check: (taskId, signal) => {
          // 检查成功时后端会执行绑定。后台和身份复查期间跳过本轮，保留原任务。
          if (document.visibilityState !== 'visible' || checkingIdentity(scope)) return;
          return inSession(controller, () => profileApi.checkCampusVerification(taskId, signal));
        },
        onProgress: (progress) => {
          if (isCurrent(controller)) setView(progress);
        },
      });
      if (outcome === 'success') {
        await readResult(controller, 'success');
      } else {
        finish(controller, { status: 'ready', message: outcome });
      }
    } catch (error) {
      onFailure(controller, error, attempt);
    }
  }

  async function initiate(controller: AbortController, account: string, password: string) {
    setView({ status: 'starting' });
    const expiresAt = Date.now() + campusTaskLifetime;
    try {
      const task = await inSession(controller, () =>
        profileApi.initiateCampusVerification({ account, password }, controller.signal)
      );
      void followTask(controller, { taskId: task.taskId, expiresAt }, task);
    } catch (error) {
      onFailure(controller, error);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allowStart || operation.current || !beginBusinessRequest(scope)) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const account = String(data.get('account') ?? '').trim();
    const password = String(data.get('password') ?? '');
    const invalid = account === '' ? 'account' : password.trim() === '' ? 'password' : undefined;
    setInvalidField(invalid);
    if (invalid) {
      const input = form.elements.namedItem(invalid);
      if (input instanceof HTMLInputElement) input.focus();
      return;
    }
    const controller = startOperation();
    if (!controller) return;
    form.reset();
    void initiate(controller, account, password);
  }

  const message = messageFor(view);
  const busy = ['starting', 'queued', 'pending', 'scan', 'checking'].includes(view.status);
  const recovery = view.status === 'resume' || view.status === 'read-again' ? view : null;
  return (
    <div className="flex flex-col gap-3">
      <output ref={statusRef} tabIndex={-1} className="text-sm text-muted-foreground empty:sr-only">
        {message && text(message)}
      </output>
      {view.status === 'ready' && (
        <form
          ref={formRef}
          method="post"
          autoComplete="off"
          className="w-full max-w-sm"
          onSubmit={submit}
        >
          <FieldGroup>
            {(['account', 'password'] as const).map((field) => (
              <Field key={field}>
                <FieldLabel htmlFor={`${id}-${field}`}>{text(field)}</FieldLabel>
                <Input
                  id={`${id}-${field}`}
                  name={field}
                  type={field === 'password' ? 'password' : 'text'}
                  autoComplete="off"
                  required
                  disabled={!canAct || !allowStart}
                  aria-invalid={invalidField === field}
                  aria-describedby={invalidField === field ? `${id}-${field}-error` : undefined}
                  onChange={() => {
                    if (invalidField === field) setInvalidField(undefined);
                  }}
                />
                {invalidField === field && (
                  <FieldError id={`${id}-${field}-error`}>
                    {text(field === 'account' ? 'accountRequired' : 'passwordRequired')}
                  </FieldError>
                )}
              </Field>
            ))}
            <Button type="submit" disabled={!canAct || !allowStart} className="self-start">
              {text('start')}
            </Button>
          </FieldGroup>
        </form>
      )}
      {qr && (
        <img
          key={qr.id}
          src={qr.src}
          alt={text('qr')}
          className="size-48 max-w-full self-start rounded-lg bg-white p-3 object-contain"
          onError={() => stop('unsupported')}
        />
      )}
      {busy && (
        <Button variant="outline" className="self-start" onClick={() => stop()}>
          {text('stop')}
        </Button>
      )}
      {recovery && (
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!canAct}
            onClick={() => {
              const controller = startOperation();
              if (!controller) return;
              if (recovery.status === 'resume') void followTask(controller, recovery.attempt);
              else void readResult(controller, recovery.reason, recovery.attempt);
            }}
          >
            {text(recovery.status === 'resume' ? 'resume' : 'refresh')}
          </Button>
          <Button variant="outline" onClick={() => stop()}>
            {text('stop')}
          </Button>
        </div>
      )}
    </div>
  );
};
