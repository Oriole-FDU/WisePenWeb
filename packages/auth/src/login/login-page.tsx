import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Card, CardContent, CardHeader } from '@wisepen/base-components/components/card';
import type * as React from 'react';

import { describeAuthError } from '../auth-errors';
import { RetryIdentity, SessionStatus } from '../session/session-status';
import type { SessionAccess } from '../session/session-store';
import { LoginAgreementDialog } from './login-agreement-dialog';
import { LoginForm } from './login-form';
import styles from './login-page.module.scss';

const logo = new URL('./logo-full-aqua-light.svg', import.meta.url).href;

const LoginBackground: React.FC = () => {
  return (
    <div className={styles.background} aria-hidden="true">
      <span className={styles.topGlow} />
      <span className={styles.rightGlow} />
      <span className={styles.bottomGlow} />

      <span className={styles.topLeftDot} />
      <span className={styles.topRightDot} />
      <span className={styles.bottomLeftDot} />
      <span className={styles.bottomRightDot} />

      <svg
        className={styles.curve}
        width="100"
        height="100"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <path d="M10 50 Q 30 20, 50 50 T 90 50" />
      </svg>
      <svg
        className={styles.circle}
        width="120"
        height="120"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="50" strokeDasharray="5 5" />
      </svg>
    </div>
  );
};

interface LoginPageProps {
  session: Exclude<SessionAccess, { status: 'authenticated' }>;
  links?: React.ReactNode;
}

export const LoginPage: React.FC<LoginPageProps> = ({ session, links }) => {
  if (
    session.status === 'checking' ||
    session.status === 'error' ||
    session.status === 'restricted'
  ) {
    return <SessionStatus session={session} />;
  }

  return (
    <main className={styles.page}>
      <LoginBackground />
      <Card className={styles.sheet} role="region" aria-labelledby="login-title">
        <CardHeader className={styles.header}>
          <img className={styles.logo} src={logo} width="149" height="27" alt="WisePen" />
          <h1 className={styles.heading} id="login-title">
            登录
          </h1>
        </CardHeader>
        <CardContent className={styles.content}>
          {session.status === 'login-unconfirmed' && (
            <div className="mb-5 grid gap-3">
              <Alert variant="destructive">
                <AlertDescription>{describeAuthError(session.error)}</AlertDescription>
              </Alert>
              <RetryIdentity />
            </div>
          )}
          {session.status === 'anonymous' && session.reason === 'expired' && (
            <Alert className="mb-5">
              <AlertDescription>会话已过期，请重新登录。</AlertDescription>
            </Alert>
          )}
          {session.status === 'anonymous' && session.reason === 'credentials-changed' && (
            <Alert className="mb-5">
              <AlertDescription>密码已修改，请使用新密码重新登录。</AlertDescription>
            </Alert>
          )}
          <LoginForm />
          {links}
          <LoginAgreementDialog />
        </CardContent>
      </Card>
    </main>
  );
};
