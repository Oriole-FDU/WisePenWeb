import { ApiError, useSessionCanAct } from '@wisepen/auth';
import { Alert, AlertDescription } from '@wisepen/base-components/components/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@wisepen/base-components/components/avatar';
import { Badge } from '@wisepen/base-components/components/badge';
import { Button, buttonVariants } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';
import type { ProfileDetails } from '@wisepen/bff/profile';
import * as React from 'react';
import { Link } from 'react-router';

import { useLanguage } from '@/lib/appearance-preferences';

import { ProfileForms } from './profile-forms';
import { ProfileAccountMismatch, useProfile } from './profile-query';
import { ChangePassword } from './verification/change-password';
import type { ValidateEmailTarget } from './verification/email-continuation';
import { VerificationPanel } from './verification/verification-panel';

const copy = {
  'zh-CN': {
    title: '个人中心',
    account: '账号信息',
    appearance: '外观',
    username: '用户名',
    campusNo: '学工号',
    email: '邮箱',
    mobile: '手机号',
    student: '学生',
    teacher: '教师',
    admin: '管理员',
    unknownRole: '未知身份',
    empty: '未填写',
    normal: '正常',
    banned: '已禁用',
    pending: '待认证',
    unknownStatus: '未知状态',
    emailVerified: '教育邮箱认证',
    campusVerified: '校园身份认证',
    fudanVerified: '复旦校园身份认证',
    verified: '已认证',
    untrusted: '暂时无法确认资料的编辑权限，请刷新后查看。',
    loading: '正在加载账号资料…',
    refresh: '刷新资料',
    mismatch: '账号资料与当前会话不匹配，请确认账号后刷新资料。',
    forbidden: '当前账号无法读取个人资料。',
    needsVerification: '请先确认当前账号的认证状态。',
    failed: '暂时无法读取账号资料，请重试。',
    binding: '认证引导',
    bindingComplete: '账号已完成身份认证。',
    continue: '继续',
    skip: '暂时跳过',
  },
  'en-US': {
    title: 'Personal center',
    account: 'Account information',
    appearance: 'Appearance',
    username: 'Username',
    campusNo: 'Campus ID',
    email: 'Email address',
    mobile: 'Mobile number',
    student: 'Student',
    teacher: 'Teacher',
    admin: 'Administrator',
    unknownRole: 'Unknown role',
    empty: 'Not provided',
    normal: 'Active',
    banned: 'Disabled',
    pending: 'Awaiting verification',
    unknownStatus: 'Unknown status',
    emailVerified: 'Education email verified',
    campusVerified: 'Campus identity verified',
    fudanVerified: 'Fudan campus identity verified',
    verified: 'Verified',
    untrusted: 'Editing permissions could not be confirmed. Refresh to check again.',
    loading: 'Loading account details…',
    refresh: 'Refresh details',
    mismatch: 'The account details did not match this session. Check your account and refresh.',
    forbidden: 'This account cannot access these profile details.',
    needsVerification: 'Check the verification status of this account first.',
    failed: 'Account details could not be loaded. Try again.',
    binding: 'Identity verification',
    bindingComplete: 'Your account is verified.',
    continue: 'Continue',
    skip: 'Skip for now',
  },
};

function avatarSource(value: string | null) {
  if (!value?.trim()) return;
  try {
    const url = new URL(value, window.location.origin);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password)
      return url.href;
  } catch {
    return;
  }
}

interface ProfileStatusProps {
  loading: boolean;
  error: unknown;
}

const ProfileStatus: React.FC<ProfileStatusProps> = ({ loading, error }) => {
  const text = copy[useLanguage()];
  if (loading) {
    return (
      <output className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner aria-hidden="true" /> {text.loading}
      </output>
    );
  }
  if (!error) return null;
  let message = text.failed;
  if (error instanceof ProfileAccountMismatch) message = text.mismatch;
  if (error instanceof ApiError) {
    if (error.kind === 'forbidden' || error.code === 1221 || error.code === 1231)
      message = text.forbidden;
    if (error.code === 1222 || error.code === 3311) message = text.needsVerification;
  }
  return (
    <Alert variant="destructive" role="alert">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
};

interface AccountSummaryProps {
  profile: ProfileDetails;
}

const AccountSummary: React.FC<AccountSummaryProps> = ({ profile }) => {
  const text = copy[useLanguage()];
  const displayName = profile.nickname?.trim() || profile.username;
  const image = avatarSource(profile.avatar);
  const role =
    profile.identityType === 1
      ? text.student
      : profile.identityType === 2
        ? text.teacher
        : profile.identityType === 3
          ? text.admin
          : text.unknownRole;
  const status =
    profile.userStatus === 'NORMAL'
      ? text.normal
      : profile.userStatus === 'BANNED'
        ? text.banned
        : profile.userStatus === 'UNIDENTIFIED'
          ? text.pending
          : text.unknownStatus;
  const verification =
    profile.verificationMode === 'EDU_EMAIL'
      ? text.emailVerified
      : profile.verificationMode === 'CAMPUS_IDENTITY_PROVIDER'
        ? profile.campusProvider === 'FUDAN' || profile.campusProvider === 'FUDAN_UIS'
          ? text.fudanVerified
          : text.campusVerified
        : text.verified;
  return (
    <section className="flex items-center gap-4 rounded-lg border bg-card p-4 sm:p-5">
      <Avatar aria-hidden="true" className="size-14 shrink-0">
        {image && <AvatarImage src={image} alt="" referrerPolicy="no-referrer" />}
        <AvatarFallback>{Array.from(displayName)[0]?.toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold break-words">{displayName}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="secondary">{role}</Badge>
          <Badge variant={profile.userStatus === 'BANNED' ? 'destructive' : 'outline'}>
            {status}
          </Badge>
          {profile.userStatus === 'NORMAL' && profile.verificationMode && (
            <Badge variant="outline">{verification}</Badge>
          )}
        </div>
      </div>
    </section>
  );
};

interface ProfileVerificationProps {
  scope: number;
  returnTo: string;
  validateTarget: ValidateEmailTarget;
}

interface ProfilePageProps extends ProfileVerificationProps {
  appearancePath: string;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  scope,
  appearancePath,
  returnTo,
  validateTarget,
}) => {
  const language = useLanguage();
  const text = copy[language];
  const canAct = useSessionCanAct();
  const { query, refreshProfile, saveProfile, canWrite } = useProfile(scope);
  const id = React.useId();
  const profile = query.data;
  const mismatched = query.error instanceof ProfileAccountMismatch;
  const accountFields = profile && [
    [text.username, profile.username],
    [text.campusNo, profile.campusNo === 'PENDING' ? null : profile.campusNo],
    [text.email, profile.email],
    [text.mobile, profile.mobile],
  ];

  return (
    <main
      lang={language}
      aria-labelledby={id}
      className="mx-auto grid w-full max-w-5xl content-start gap-4 px-4 py-6 sm:gap-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 id={id} className="text-2xl font-semibold tracking-tight">
          {text.title}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Link to={appearancePath} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
            {text.appearance}
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canAct || query.isFetching}
            onClick={() => {
              void refreshProfile().catch(() => {});
            }}
          >
            {text.refresh}
          </Button>
        </div>
      </header>
      <ProfileStatus loading={query.isPending} error={query.error} />
      {profile && accountFields && (
        <div hidden={mismatched} className={mismatched ? undefined : 'grid gap-4 sm:gap-5'}>
          {profile.userStatus === 'UNIDENTIFIED' && !profile.verificationMode && !mismatched && (
            <VerificationPanel
              scope={scope}
              userId={profile.userId}
              returnTo={returnTo}
              allowStart={canWrite}
              validateTarget={validateTarget}
              refreshProfile={refreshProfile}
            />
          )}
          <AccountSummary profile={profile} />
          <section
            className="grid gap-4 rounded-lg border bg-card p-4 sm:p-5"
            aria-labelledby={`${id}-account`}
          >
            <header className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`${id}-account`} className="text-lg font-semibold">
                {text.account}
              </h2>
              {!query.error && <ChangePassword scope={scope} />}
            </header>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {accountFields.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm font-medium">{label}</dt>
                  <dd className="mt-1 text-sm break-all text-muted-foreground">
                    {value?.trim() || text.empty}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          {profile.userStatus === 'NORMAL' &&
            profile.identityType !== 3 &&
            (!profile.readonlyFields ||
              (profile.identityType !== 1 && profile.identityType !== 2)) && (
              <output className="text-sm text-muted-foreground">{text.untrusted}</output>
            )}
          <ProfileForms
            scope={scope}
            profile={profile}
            canWrite={canWrite}
            saveProfile={saveProfile}
            refreshProfile={refreshProfile}
          />
        </div>
      )}
    </main>
  );
};

interface BindingOnboardingPageProps extends ProfileVerificationProps {
  destination: string;
}

export const BindingOnboardingPage: React.FC<BindingOnboardingPageProps> = ({
  scope,
  returnTo,
  validateTarget,
  destination,
}) => {
  const language = useLanguage();
  const text = copy[language];
  const canAct = useSessionCanAct();
  const { query, refreshProfile, canWrite } = useProfile(scope);
  const profile = query.error instanceof ProfileAccountMismatch ? undefined : query.data;
  const verified = profile?.userStatus === 'NORMAL' && !query.error;
  return (
    <main lang={language} className="mx-auto grid w-full max-w-3xl content-start gap-4 px-4 py-6">
      <h1 className="text-2xl font-semibold">{text.binding}</h1>
      <ProfileStatus loading={query.isPending} error={query.error} />
      {verified && (
        <output className="text-sm text-muted-foreground">{text.bindingComplete}</output>
      )}
      {profile?.userStatus === 'UNIDENTIFIED' && !profile.verificationMode && (
        <VerificationPanel
          scope={scope}
          userId={profile.userId}
          returnTo={returnTo}
          allowStart={canWrite}
          validateTarget={validateTarget}
          refreshProfile={refreshProfile}
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Link to={destination} replace className={buttonVariants({ variant: 'outline' })}>
          {verified ? text.continue : text.skip}
        </Link>
        {query.error && (
          <Button
            type="button"
            disabled={!canAct || query.isFetching}
            onClick={() => {
              void refreshProfile().catch(() => {});
            }}
          >
            {text.refresh}
          </Button>
        )}
      </div>
    </main>
  );
};
