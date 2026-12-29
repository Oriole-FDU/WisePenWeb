import { ApiError } from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import * as React from 'react';
import { Link } from 'react-router';

import { sendResetMail } from '../apis/password-api';
import { PublicAuthCard } from './public-auth-card';

interface ForgotPasswordPageProps {
  loginPath: string;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ loginPath }) => {
  const id = React.useId();
  const usernameInput = React.useRef<HTMLInputElement>(null);
  const submitting = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [invalid, setInvalid] = React.useState(false);
  const [result, setResult] = React.useState<'received' | 'failed'>();

  async function sendMail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const username = String(new FormData(form).get('username') ?? '').trim();
    setInvalid(!username);
    setResult(undefined);
    if (!username) {
      usernameInput.current?.focus();
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      await sendResetMail(username);
      if (form.isConnected) setResult('received');
    } catch (failure) {
      if (!form.isConnected) return;
      // 发信服务错误也沿用公开回执，避免间接暴露用户名是否存在。
      setResult(failure instanceof ApiError && failure.code === 3231 ? 'received' : 'failed');
    } finally {
      submitting.current = false;
      if (form.isConnected) setPending(false);
    }
  }

  return (
    <PublicAuthCard title="找回密码">
      <form method="post" noValidate aria-busy={pending} onSubmit={sendMail}>
        <FieldGroup className="gap-4">
          <Field data-invalid={invalid}>
            <FieldLabel htmlFor={id}>用户名</FieldLabel>
            <Input
              ref={usernameInput}
              id={id}
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              required
              disabled={pending}
              aria-invalid={invalid}
              aria-describedby={invalid ? `${id}-error` : undefined}
              onChange={() => {
                setInvalid(false);
                setResult(undefined);
              }}
            />
            <FieldError id={`${id}-error`}>{invalid && '请输入用户名。'}</FieldError>
          </Field>
          {result === 'received' && (
            <Alert>
              <AlertDescription>如果该账号可以接收重置邮件，请查收邮箱。</AlertDescription>
            </Alert>
          )}
          {result === 'failed' && (
            <Alert variant="destructive">
              <AlertDescription>暂时无法确认请求结果，请稍后重试。</AlertDescription>
            </Alert>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? '正在提交…' : '发送重置邮件'}
          </Button>
        </FieldGroup>
      </form>
      <Link to={loginPath} className="text-sm text-primary underline underline-offset-4">
        返回登录
      </Link>
    </PublicAuthCard>
  );
};
