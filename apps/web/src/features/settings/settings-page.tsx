import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import { Textarea } from '@wisepen/base-components/components/textarea';
import { Check } from 'lucide-react';
import * as React from 'react';
import { UserAvatar, useCurrentUserProfile, useProfileStore } from '@/features/auth';
import { FORUM_HOME_PATH, ForumBackButton, ForumColumn } from '@/features/forum';

export const SettingsPage: React.FC = () => {
  const profile = useCurrentUserProfile();
  const storedBio = useProfileStore((state) => state.bio);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const [displayName, setDisplayName] = React.useState(profile.nickname ?? '');
  const [bio, setBio] = React.useState(storedBio ?? '');
  const [saved, setSaved] = React.useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateProfile({
      displayName: displayName.trim() || undefined,
      bio: bio.trim() || undefined,
    });
    setSaved(true);
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4 pb-10">
        <div className="pb-3">
          <ForumBackButton to={FORUM_HOME_PATH} />
        </div>
        <header className="border-b pb-5">
        <h1 className="m-0 text-2xl font-semibold tracking-tight text-foreground">编辑个人资料</h1>
        <p className="m-0 mt-1.5 text-sm text-muted-foreground">
          管理你在论坛中展示的个人信息。
        </p>
      </header>
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="flex items-center gap-4 rounded-lg border bg-neutral-50/60 p-4">
          <UserAvatar />
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-semibold text-foreground">
              {profile.displayName ?? '用户'}
            </p>
            {profile.username && (
              <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">@{profile.username}</p>
            )}
          </div>
        </div>
        <FieldGroup className="gap-5">
          <Field className="gap-2">
            <FieldLabel htmlFor="settings-username">用户名</FieldLabel>
            <Input
              id="settings-username"
              value={profile.username ?? ''}
              readOnly
              disabled
              className="bg-neutral-50"
            />
            <FieldDescription>用户名用于登录和身份识别，暂时不可修改。</FieldDescription>
          </Field>
          <Field className="gap-2">
            <FieldLabel htmlFor="settings-display-name">显示名称</FieldLabel>
            <Input
              id="settings-display-name"
              value={displayName}
              maxLength={32}
              placeholder="输入显示名称"
              onChange={(event) => {
                setDisplayName(event.target.value);
                setSaved(false);
              }}
            />
            <FieldDescription>留空时会使用账号默认名称。</FieldDescription>
          </Field>
          <Field className="gap-2">
            <FieldLabel htmlFor="settings-bio">个人简介</FieldLabel>
            <Textarea
              id="settings-bio"
              value={bio}
              maxLength={160}
              placeholder="简单介绍一下自己"
              className="min-h-24 resize-none"
              onChange={(event) => {
                setBio(event.target.value);
                setSaved(false);
              }}
            />
            <FieldDescription>{bio.length}/160</FieldDescription>
          </Field>
        </FieldGroup>
        <div className="flex items-center justify-end gap-3 border-t pt-5">
          {saved && (
            <span role="status" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Check aria-hidden="true" className="size-4" />
              已保存
            </span>
          )}
          <Button type="submit">保存修改</Button>
        </div>
        </form>
      </div>
    </ForumColumn>
  );
};
