import {
  ApiError,
  beginBusinessRequest,
  endBusinessSession,
  isSessionScopeCurrent,
  recheckBusinessSession,
  recheckSessionAfterCredentialWrite,
  useSessionCanAct,
  useSessionStore,
} from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@wisepen/base-components/components/dialog';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import * as React from 'react';

import { changePassword, NewPasswordFields, useNewPasswordFields } from '@/features/auth';
import { useLanguage } from '@/lib/appearance-preferences';

const copy = {
  'zh-CN': {
    title: '修改密码',
    description: '修改成功后需要使用新密码重新登录。',
    oldPassword: '旧密码',
    oldRequired: '请输入旧密码。',
    oldInvalid: '旧密码错误。',
    unchanged: '新密码不能与旧密码相同。',
    checking: '正在重新确认登录状态。',
    unknown: '暂时无法确认密码是否已修改。请先确认登录状态。',
    failure: '修改密码失败，请稍后重试。',
    pending: '正在修改…',
    cancel: '取消',
  },
  'en-US': {
    title: 'Change password',
    description: 'After changing your password, sign in again with the new one.',
    oldPassword: 'Current password',
    oldRequired: 'Enter your current password.',
    oldInvalid: 'Your current password is incorrect.',
    unchanged: 'Choose a password different from your current one.',
    checking: 'Checking your sign-in status again.',
    unknown: 'The password change could not be confirmed. Check your sign-in status first.',
    failure: 'The password could not be changed. Try again later.',
    pending: 'Changing…',
    cancel: 'Cancel',
  },
};

interface ChangePasswordProps {
  scope: number;
}

export const ChangePassword: React.FC<ChangePasswordProps> = ({ scope }) => {
  const language = useLanguage();
  const text = copy[language];
  const canAct = useSessionCanAct();
  const formRef = React.useRef<HTMLFormElement>(null);
  const oldInput = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const submitting = React.useRef(false);
  const [pending, setPending] = React.useState(false);

  const id = React.useId();
  const newPasswordFields = useNewPasswordFields();
  const [oldError, setOldError] = React.useState<'oldRequired' | 'oldInvalid'>();
  const [error, setError] = React.useState<'unchanged' | 'checking' | 'unknown' | 'failure'>();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const snapshot = beginBusinessRequest(scope);
    if (!snapshot) return;
    const form = event.currentTarget;
    const oldPassword = String(new FormData(form).get('oldPassword') ?? '');
    const oldPresent = Boolean(oldPassword.trim());
    const newPassword = newPasswordFields.validate(form, oldPresent);
    setError(undefined);
    setOldError(oldPresent ? undefined : 'oldRequired');
    if (!oldPresent) {
      oldInput.current?.focus();
      return;
    }
    if (!newPassword) return;

    submitting.current = true;
    setPending(true);
    const controller = new AbortController();
    const unsubscribe = useSessionStore.subscribe(() => {
      if (!isSessionScopeCurrent(scope)) controller.abort();
    });
    try {
      await changePassword(oldPassword, newPassword, controller.signal);
      if (isSessionScopeCurrent(scope)) {
        form.reset();
        endBusinessSession(scope);
      }
    } catch (failure) {
      if (!isSessionScopeCurrent(scope)) return;
      if (failure instanceof ApiError) {
        if (failure.kind === 'cancelled') return;
        if (failure.kind === 'unauthorized') {
          if (form.isConnected) {
            newPasswordFields.clear(form);
            setError('checking');
          }
          recheckBusinessSession(snapshot);
          return;
        }
        if (failure.code === 3131) {
          if (form.isConnected) setOldError('oldInvalid');
          return;
        }
        if (failure.code === 3241) {
          if (form.isConnected) setError('unchanged');
          return;
        }
        if (
          failure.kind === 'forbidden' ||
          failure.kind === 'business' ||
          (failure.kind === 'http' && (failure.status ?? 500) < 500)
        ) {
          if (form.isConnected) setError('failure');
          return;
        }
      }
      if (form.isConnected) {
        newPasswordFields.clear(form);
        setError('unknown');
      }
      recheckSessionAfterCredentialWrite(scope);
    } finally {
      unsubscribe();
      submitting.current = false;
      if (isSessionScopeCurrent(scope) && form.isConnected) setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (submitting.current) return;
        if (!nextOpen) {
          if (formRef.current) newPasswordFields.clear(formRef.current);
          setOldError(undefined);
          setError(undefined);
        }
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger render={<Button variant="outline" disabled={!canAct} />}>
        {text.title}
      </DialogTrigger>
      <DialogContent
        lang={language}
        initialFocus={oldInput}
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.description}</DialogDescription>
        </DialogHeader>
        {open && (
          <form
            ref={formRef}
            method="post"
            noValidate
            aria-busy={pending}
            onChange={(event) => {
              newPasswordFields.revalidate(event);
              setError(undefined);
            }}
            onSubmit={submit}
          >
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(oldError)}>
                <FieldLabel htmlFor={id}>{text.oldPassword}</FieldLabel>
                <Input
                  ref={oldInput}
                  id={id}
                  name="oldPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  disabled={pending || !canAct}
                  aria-invalid={Boolean(oldError)}
                  aria-describedby={oldError ? `${id}-error` : undefined}
                  onChange={() => setOldError(undefined)}
                />
                <FieldError id={`${id}-error`}>{oldError && text[oldError]}</FieldError>
              </Field>
              <NewPasswordFields
                errors={newPasswordFields.errors}
                serverError={error === 'unchanged' ? text.unchanged : undefined}
                disabled={pending || !canAct}
                language={language}
              />
              {error && error !== 'unchanged' && (
                <Alert variant="destructive">
                  <AlertDescription>{text[error]}</AlertDescription>
                </Alert>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <DialogClose render={<Button variant="outline" disabled={pending} />}>
                  {text.cancel}
                </DialogClose>
                <Button type="submit" disabled={pending || !canAct}>
                  {pending ? text.pending : text.title}
                </Button>
              </div>
            </FieldGroup>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
