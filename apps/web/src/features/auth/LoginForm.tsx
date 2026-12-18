import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@wisepen/base-components/components/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@wisepen/base-components/components/input-group';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { ApiError } from '@/apis/request';
import { describeAuthError } from './authError';
import styles from './LoginPage.module.scss';
import { useSession } from './session';

export function LoginForm() {
  const { signIn } = useSession();
  const id = useId();
  const accountId = `${id}-account`;
  const passwordId = `${id}-password`;
  const [fields, setFields] = useState<{ account?: string; password?: string }>({});
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const values = new FormData(event.currentTarget);
    const account = String(values.get('account') ?? '').trim();
    const password = String(values.get('password') ?? '');
    const validation = {
      account: account ? undefined : '请输入学工号或用户名',
      password: password ? undefined : '请输入密码',
    };
    setFields(validation);
    setError('');
    if (validation.account || validation.password) return;

    setPending(true);
    try {
      await signIn({ account, password });
    } catch (failure) {
      if (!(failure instanceof ApiError)) {
        setError('登录失败，请重试。');
      } else if (failure.kind === 'unauthorized' && failure.code !== 3121) {
        setError('账号或密码错误。');
      } else if (failure.kind !== 'cancelled') {
        setError(describeAuthError(failure));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" noValidate aria-busy={pending} onSubmit={handleSubmit}>
      <FieldGroup className="gap-5">
        <Field className="gap-2" data-invalid={Boolean(fields.account)}>
          <FieldLabel htmlFor={accountId}>学工号/用户名</FieldLabel>
          <InputGroup className="h-10">
            <InputGroupAddon>
              <User aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id={accountId}
              name="account"
              placeholder="输入学工号/用户名"
              autoComplete="username"
              autoCapitalize="none"
              required
              disabled={pending}
              aria-invalid={Boolean(fields.account)}
              aria-describedby={fields.account ? `${accountId}-error` : undefined}
            />
          </InputGroup>
          <FieldError id={`${accountId}-error`}>{fields.account}</FieldError>
        </Field>
        <Field className="gap-2" data-invalid={Boolean(fields.password)}>
          <FieldLabel htmlFor={passwordId}>密码</FieldLabel>
          <InputGroup className="h-10">
            <InputGroupAddon>
              <Lock aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id={passwordId}
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              placeholder="输入密码"
              autoComplete="current-password"
              required
              disabled={pending}
              aria-invalid={Boolean(fields.password)}
              aria-describedby={fields.password ? `${passwordId}-error` : undefined}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                aria-label={passwordVisible ? '隐藏密码' : '显示密码'}
                aria-controls={passwordId}
                disabled={pending}
                onClick={() => setPasswordVisible((visible) => !visible)}
              >
                {passwordVisible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldError id={`${passwordId}-error`}>{fields.password}</FieldError>
        </Field>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" size="lg" className={styles.submit} disabled={pending}>
          {pending ? '正在登录…' : '登录'}
        </Button>
      </FieldGroup>
    </form>
  );
}
