import { Button } from '@wisepen/base-components/components/button';
import type { ProfileDetails } from '@wisepen/bff/profile';
import * as React from 'react';

import { useLanguage } from '@/lib/appearance-preferences';

import { CampusVerification } from './campus-verification';
import type { ValidateEmailTarget } from './email-continuation';
import { EmailVerificationForm } from './email-verification-form';

interface VerificationPanelProps {
  scope: number;
  userId: string;
  returnTo: string;
  allowStart: boolean;
  validateTarget: ValidateEmailTarget;
  refreshProfile: () => Promise<ProfileDetails>;
}

const copy = {
  'zh-CN': {
    title: '完成身份认证',
    description: '认证后即可按账号权限使用资料管理等功能。',
    email: '教育邮箱',
    campus: '复旦校园身份',
  },
  'en-US': {
    title: 'Verify your identity',
    description:
      'Verification unlocks profile editing and other features according to your account permissions.',
    email: 'Education email',
    campus: 'Fudan campus identity',
  },
};

export const VerificationPanel: React.FC<VerificationPanelProps> = ({
  scope,
  userId,
  returnTo,
  allowStart,
  validateTarget,
  refreshProfile,
}) => {
  const language = useLanguage();
  const text = copy[language];
  const id = React.useId();
  const [method, setMethod] = React.useState<'email' | 'campus'>('email');
  const campusButton = React.useRef<HTMLButtonElement>(null);
  return (
    <section className="grid gap-4 rounded-lg border bg-card p-4 sm:p-5" aria-labelledby={id}>
      <div>
        <h2 id={id} className="text-lg font-semibold">
          {text.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{text.description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={method === 'email' ? 'default' : 'outline'}
          aria-pressed={method === 'email'}
          onClick={() => setMethod('email')}
        >
          {text.email}
        </Button>
        <Button
          type="button"
          ref={campusButton}
          variant={method === 'campus' ? 'default' : 'outline'}
          aria-pressed={method === 'campus'}
          onClick={() => setMethod('campus')}
        >
          {text.campus}
        </Button>
      </div>
      <div className="max-w-lg">
        {method === 'email' ? (
          <EmailVerificationForm
            scope={scope}
            userId={userId}
            returnTo={returnTo}
            allowStart={allowStart}
            validateTarget={validateTarget}
            refreshProfile={refreshProfile}
            onChooseCampus={() => {
              setMethod('campus');
              campusButton.current?.focus();
            }}
          />
        ) : (
          <CampusVerification
            scope={scope}
            userId={userId}
            allowStart={allowStart}
            refreshProfile={refreshProfile}
          />
        )}
      </div>
    </section>
  );
};
