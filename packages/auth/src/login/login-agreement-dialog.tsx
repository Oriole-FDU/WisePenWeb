import { Button } from '@wisepen/base-components/components/button';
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
import type * as React from 'react';

import { loginAgreement } from './login-agreement';
import styles from './login-page.module.scss';

interface LoginAgreementDialogProps {
  label?: string;
}

export const LoginAgreementDialog: React.FC<LoginAgreementDialogProps> = ({ label }) => {
  return (
    <p className={styles.agreement}>
      {label === undefined && '登录系统即视为接受'}
      <Dialog>
        <DialogTrigger render={<Button variant="link" className={styles.agreementLink} />}>
          {label ?? '用户协议'}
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
};
