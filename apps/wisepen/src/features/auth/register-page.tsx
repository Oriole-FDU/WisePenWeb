import { ApiError, LoginAgreementDialog, useSessionStore } from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Checkbox } from '@wisepen/base-components/components/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wisepen/base-components/components/dialog';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import * as React from 'react';
import { Link, useBeforeUnload, useBlocker, useLocation } from 'react-router';

import { registerAccount } from './apis/register-api';
import { NewPasswordFields, useNewPasswordFields } from './password/new-password-fields';
import { PublicAuthCard } from './password/public-auth-card';

interface RegisterPageProps {
  loginPath: string;
  onRegistered: () => void;
}

interface RegisterErrors {
  username?: string;
  inviteCode?: string;
  agreement?: string;
}

const campusNo = /^(?:[0-9]{11}|[0-9]{5}XH[0-9]{4})$/;
const validUsername = /^(?=.*[A-Za-z])[A-Za-z0-9_]{4,20}$/;
const validInvite = /^[A-Z0-9]{4,16}$/;

function normalizeInvite(value: string) {
  return value.trim().toUpperCase();
}

function inviteFromLink(search: string) {
  const invites = new URLSearchParams(search).getAll('invite');
  const invite = invites.length === 1 ? normalizeInvite(invites[0]) : '';
  return validInvite.test(invite) ? invite : '';
}

function registerFields(form: HTMLFormElement) {
  const values = new FormData(form);
  return {
    username: String(values.get('username') ?? '').trim(),
    inviteCode: normalizeInvite(String(values.get('inviteCode') ?? '')),
  };
}

interface RegisterFormProps extends RegisterPageProps {
  prefilledInvite: string;
}

const RegisterForm: React.FC<RegisterFormProps> = ({
  loginPath,
  onRegistered,
  prefilledInvite,
}) => {
  const access = useSessionStore((state) => state.access);
  const signingIn = useSessionStore((state) => state.signingIn);
  const request = React.useRef<AbortController | undefined>(undefined);
  const registrationSettled = React.useRef(false);
  const id = React.useId();
  const agreementInput = React.useRef<HTMLElement>(null);
  const newPasswordFields = useNewPasswordFields();
  const [agreement, setAgreement] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const [errors, setErrors] = React.useState<RegisterErrors>({});
  const [failure, setFailure] = React.useState('');
  const [phase, setPhase] = React.useState<
    'form' | 'registering' | 'signing-in' | 'created' | 'unknown'
  >('form');
  const entering = phase === 'form' || phase === 'registering';
  const anonymous = access.status === 'anonymous';
  const keepForm = anonymous || access.status === 'checking' || access.status === 'error';

  React.useLayoutEffect(() => () => request.current?.abort(), []);
  React.useEffect(() => {
    function checkBeforeRegistering() {
      if (document.visibilityState === 'visible')
        useSessionStore.getState().recheckAnonymousSession();
    }
    document.addEventListener('visibilitychange', checkBeforeRegistering);
    return () => document.removeEventListener('visibilitychange', checkBeforeRegistering);
  }, []);

  const shouldBlock = () => (dirty || agreement) && !registrationSettled.current && keepForm;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      shouldBlock() &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search)
  );
  useBeforeUnload((event) => {
    if (shouldBlock()) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const before = useSessionStore.getState();
    if (
      request.current ||
      registrationSettled.current ||
      before.access.status !== 'anonymous' ||
      before.signingIn
    )
      return;
    const form = event.currentTarget;
    const { username, inviteCode } = registerFields(form);
    const validation: RegisterErrors = {
      username: !username
        ? '请输入用户名。'
        : campusNo.test(username)
          ? '请使用用户名，学工号不可用于注册。'
          : validUsername.test(username)
            ? undefined
            : '请输入 4 至 20 位字母、数字或下划线，至少包含一个英文字母。',
      inviteCode:
        inviteCode && !validInvite.test(inviteCode) ? '请输入 4 至 16 位字母或数字。' : undefined,
      agreement: agreement ? undefined : '请阅读并同意用户协议。',
    };

    setErrors(validation);
    setFailure('');
    const newPassword = newPasswordFields.validate(form, !validation.username);
    if (validation.username) {
      const usernameInput = form.elements.namedItem('username');
      if (usernameInput instanceof HTMLInputElement) usernameInput.focus();
      return;
    }
    if (!newPassword) return;
    if (validation.inviteCode) {
      const inviteInput = form.elements.namedItem('inviteCode');
      if (inviteInput instanceof HTMLInputElement) inviteInput.focus();
      return;
    }
    if (validation.agreement) {
      agreementInput.current?.focus();
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setPhase('registering');
    try {
      await registerAccount(username, newPassword, inviteCode, controller.signal);
    } catch (error) {
      if (controller.signal.aborted) return;
      const result = error instanceof ApiError ? error : undefined;
      if (
        !result ||
        result.kind === 'network' ||
        result.kind === 'timeout' ||
        result.kind === 'invalid-response' ||
        (result.kind === 'http' && (result.status ?? 500) >= 500)
      ) {
        registrationSettled.current = true;
        if (form.isConnected) newPasswordFields.clear(form);
        setPhase('unknown');
        return;
      }
      request.current = undefined;
      setPhase('form');
      if (useSessionStore.getState().access !== before.access) return;
      if (result.code === 3211) setErrors({ username: '该用户名已被使用。' });
      else if (result.code === 4011) setErrors({ inviteCode: '邀请码不存在。' });
      else setFailure('暂时无法注册，请稍后重试。');
      return;
    }

    if (controller.signal.aborted) return;
    registrationSettled.current = true;
    if (form.isConnected) newPasswordFields.clear(form);
    const current = useSessionStore.getState();
    if (
      document.visibilityState !== 'visible' ||
      current.access !== before.access ||
      current.signingIn
    ) {
      setPhase('created');
      return;
    }

    setPhase('signing-in');
    try {
      await current.signIn(
        { account: username, password: newPassword },
        { username, signal: controller.signal, onConfirmed: onRegistered }
      );
    } catch {
      // 账号已创建，用户可以从登录入口重新登录。
    } finally {
      if (!controller.signal.aborted) setPhase('created');
    }
  }

  const pending = phase === 'registering' || signingIn || !anonymous;
  const canRecheck =
    phase === 'created' &&
    (access.status === 'login-unconfirmed' ||
      access.status === 'error' ||
      access.status === 'restricted');

  return (
    <PublicAuthCard title="注册">
      {entering && keepForm && (
        <form
          hidden={!anonymous}
          method="post"
          noValidate
          aria-busy={pending}
          onSubmit={submit}
          onChange={(event) => {
            const form = event.currentTarget;
            const values = new FormData(form);
            const { username, inviteCode } = registerFields(form);
            setDirty(
              Boolean(
                username ||
                values.get('newPassword') ||
                values.get('confirmPassword') ||
                inviteCode !== prefilledInvite
              )
            );
            newPasswordFields.revalidate(event);
            setFailure('');
          }}
        >
          <FieldGroup className="gap-4">
            <Field data-invalid={Boolean(errors.username)}>
              <FieldLabel htmlFor={`${id}-username`}>用户名</FieldLabel>
              <Input
                id={`${id}-username`}
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                disabled={pending}
                required
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? `${id}-username-error` : undefined}
                onChange={() => setErrors((previous) => ({ ...previous, username: undefined }))}
              />
              <FieldError id={`${id}-username-error`}>{errors.username}</FieldError>
            </Field>
            <NewPasswordFields errors={newPasswordFields.errors} disabled={pending} />
            <Field data-invalid={Boolean(errors.inviteCode)}>
              <FieldLabel htmlFor={`${id}-invite`}>邀请码（可选）</FieldLabel>
              <Input
                id={`${id}-invite`}
                name="inviteCode"
                defaultValue={prefilledInvite}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={pending}
                aria-invalid={Boolean(errors.inviteCode)}
                aria-describedby={errors.inviteCode ? `${id}-invite-error` : undefined}
                onChange={() => setErrors((previous) => ({ ...previous, inviteCode: undefined }))}
              />
              <FieldError id={`${id}-invite-error`}>{errors.inviteCode}</FieldError>
            </Field>
            <Field data-invalid={Boolean(errors.agreement)}>
              <div className="flex flex-wrap items-center gap-2">
                <Checkbox
                  ref={agreementInput}
                  id={`${id}-agreement`}
                  aria-label="我已阅读并同意用户协议"
                  checked={agreement}
                  required
                  disabled={pending}
                  aria-invalid={Boolean(errors.agreement)}
                  aria-describedby={errors.agreement ? `${id}-agreement-error` : undefined}
                  onCheckedChange={(checked) => {
                    setAgreement(checked);
                    setErrors((previous) => ({ ...previous, agreement: undefined }));
                  }}
                />
                <FieldLabel htmlFor={`${id}-agreement`}>我已阅读并同意</FieldLabel>
                <LoginAgreementDialog label="用户协议" />
              </div>
              <FieldError id={`${id}-agreement-error`}>{errors.agreement}</FieldError>
            </Field>
            {failure && (
              <Alert variant="destructive">
                <AlertDescription>{failure}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? '正在注册…' : '注册'}
            </Button>
          </FieldGroup>
        </form>
      )}
      {phase === 'signing-in' && (
        <output className="text-sm text-muted-foreground">账号已创建，正在登录并确认身份。</output>
      )}
      {phase === 'created' && (
        <Alert>
          <AlertDescription>
            {access.status === 'authenticated'
              ? '账号已创建。当前浏览器已有会话，请确认后再使用新账号登录。'
              : '账号已创建，暂未确认登录。可以前往登录页继续。'}
          </AlertDescription>
        </Alert>
      )}
      {phase === 'unknown' && (
        <Alert variant="destructive">
          <AlertDescription>
            暂时无法确认账号是否创建。请先尝试登录，再决定是否重新注册。
          </AlertDescription>
        </Alert>
      )}
      {entering && !anonymous && (
        <Alert>
          <AlertDescription>
            {access.status === 'authenticated'
              ? '当前浏览器已登录，请退出当前账号后再注册。'
              : '确认当前登录状态后才能注册。'}
          </AlertDescription>
        </Alert>
      )}
      {(canRecheck || (phase === 'form' && access.status === 'error')) && (
        <Button
          type="button"
          variant="outline"
          onClick={() => void useSessionStore.getState().retryIdentity()}
        >
          重新确认登录状态
        </Button>
      )}
      <Link to={loginPath} className="text-sm text-primary underline underline-offset-4">
        前往登录
      </Link>
      <Dialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>离开注册页？</DialogTitle>
            <DialogDescription>
              {phase === 'registering'
                ? '提交仍在进行。离开后可前往登录页确认结果。'
                : '离开后会丢失已填写的内容。'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => blocker.reset?.()}>
              继续填写
            </Button>
            <Button
              type="button"
              onClick={() => {
                request.current?.abort();
                blocker.proceed?.();
              }}
            >
              离开
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PublicAuthCard>
  );
};

export const RegisterPage: React.FC<RegisterPageProps> = (props) => {
  const { search } = useLocation();
  return <RegisterForm key={search} {...props} prefilledInvite={inviteFromLink(search)} />;
};
