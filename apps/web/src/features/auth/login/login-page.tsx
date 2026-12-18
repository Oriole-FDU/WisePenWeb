import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import { Card, CardContent, CardHeader } from '@wisepen/base-components/components/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@wisepen/base-components/components/dialog';
import { ScrollArea } from '@wisepen/base-components/components/scroll-area';
import { describeAuthError } from '../auth-errors';
import { useSession } from '../session/session-context';
import { RetryIdentity, SessionStatus } from '../session/session-status';
import { loginAgreement } from './login-agreement';
import { LoginForm } from './login-form';
import styles from './login-page.module.scss';

const logo = new URL('./logo-full-aqua-light.svg', import.meta.url).href;

function LoginBackground() {
  return (
    <div className={styles.background} aria-hidden="true">
      <span className={styles.topGlow} />
      <span className={styles.rightGlow} />
      <span className={styles.bottomGlow} />

      <span className={styles.topLeftDot} />
      <span className={styles.topRightDot} />
      <span className={styles.bottomLeftDot} />
      <span className={styles.bottomRightDot} />

      <svg className={styles.curve} width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M10 50 Q 30 20, 50 50 T 90 50" />
      </svg>
      <svg className={styles.circle} width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="50" strokeDasharray="5 5" />
      </svg>
    </div>
  );
}

function LoginAgreement() {
  return (
    <p className={styles.agreement}>
      登录系统即视为接受
      <Dialog>
        <DialogTrigger render={<Button variant="link" className={styles.agreementLink} />}>
          用户协议
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{loginAgreement.title}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[65dvh] pr-2">
            {loginAgreement.sections.map((section) => (
              <section key={section.title} className="mb-5">
                <h3 className="text-base font-semibold">{section.title}</h3>
                <ol className="mt-2 flex list-decimal flex-col gap-2 pl-5">
                  {section.clauses.map((clause) => (
                    <li key={clause.text}>
                      {clause.text}
                      {clause.items && (
                        <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5">
                          {clause.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ol>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </ScrollArea>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>{loginAgreement.close}</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </p>
  );
}

export function LoginPage() {
  const { session } = useSession();
  if (
    session.status === 'checking' ||
    (session.status === 'error' && !(session.afterLogin && session.error.kind === 'unauthorized'))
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
          {session.status === 'error' && (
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
          <LoginForm />
          <LoginAgreement />
        </CardContent>
      </Card>
    </main>
  );
}
