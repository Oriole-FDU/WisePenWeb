import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import { Textarea } from '@wisepen/base-components/components/textarea';
import { Check, Pencil } from 'lucide-react';
import * as React from 'react';

import {
  AVATAR_ACCEPT,
  PROFILE_PATH,
  readAvatarAsDataUrl,
  useCurrentUserProfile,
  useProfileStore,
  UserAvatar,
  validateAvatarFile,
} from '@/features/account';
import { ForumBackButton, ForumColumn } from '@/features/forum';

import { ThemeColorPicker } from './components/theme-color-picker';

export const SettingsPage: React.FC = () => {
  const profile = useCurrentUserProfile();
  const storedBio = useProfileStore((state) => state.bio);
  const storedAvatar = useProfileStore((state) => state.avatar);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const [displayName, setDisplayName] = React.useState(profile.nickname ?? '');
  const [bio, setBio] = React.useState(storedBio ?? '');
  const [avatar, setAvatar] = React.useState<string | undefined>(storedAvatar);
  const [avatarError, setAvatarError] = React.useState<string>();
  const [avatarPending, setAvatarPending] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const avatarInputId = React.useId();
  const avatarErrorId = `${avatarInputId}-error`;
  const usernameDescriptionId = React.useId();
  const avatarInputRef = React.useRef<HTMLInputElement>(null);

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setSaved(false);
    const validationError = validateAvatarFile(file);
    if (validationError) {
      input.value = '';
      setAvatarError(validationError);
      return;
    }

    setAvatarError(undefined);
    setAvatarPending(true);
    try {
      setAvatar(await readAvatarAsDataUrl(file));
    } catch {
      input.value = '';
      setAvatarError('图片读取失败，请重试');
    } finally {
      setAvatarPending(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (avatarPending) return;

    const nextDisplayName = displayName.trim();
    const nextBio = bio.trim();
    updateProfile({
      displayName: nextDisplayName || undefined,
      bio: nextBio || undefined,
      avatar,
    });
    setDisplayName(nextDisplayName);
    setBio(nextBio);
    setAvatarError(undefined);
    setSaved(true);
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4 pb-6">
        <div className="pb-3">
          <ForumBackButton to={PROFILE_PATH} />
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <FieldGroup className="gap-6">
            <div className="space-y-2">
              <div className="flex items-start gap-4">
                <div className="shrink-0 space-y-2">
                  <FieldLabel htmlFor={avatarInputId}>头像</FieldLabel>
                  <div className="group/avatar relative w-fit">
                    <UserAvatar profile={{ avatar, displayName: profile.displayName }} size="xl" />
                    <input
                      ref={avatarInputRef}
                      id={avatarInputId}
                      type="file"
                      accept={AVATAR_ACCEPT}
                      disabled={avatarPending}
                      aria-busy={avatarPending}
                      aria-invalid={Boolean(avatarError)}
                      aria-describedby={avatarError ? avatarErrorId : undefined}
                      className="sr-only"
                      onChange={(event) => void handleAvatarChange(event)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      disabled={avatarPending}
                      aria-label="更换头像"
                      title="更换头像"
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute right-0 bottom-0 rounded-full bg-background opacity-0 shadow-sm transition-opacity group-hover/avatar:opacity-100 group-focus-within/avatar:opacity-100 focus-visible:opacity-100"
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <Field className="min-w-0 flex-1 gap-2">
                  <FieldLabel htmlFor="settings-username">用户名</FieldLabel>
                  <Input
                    id="settings-username"
                    value={displayName}
                    maxLength={32}
                    aria-describedby={profile.username ? usernameDescriptionId : undefined}
                    onChange={(event) => {
                      setDisplayName(event.target.value);
                      setSaved(false);
                    }}
                  />
                  {profile.username && (
                    <FieldDescription id={usernameDescriptionId} className="mt-0 text-xs">
                      @{profile.username}
                    </FieldDescription>
                  )}
                </Field>
              </div>
              <FieldError id={avatarErrorId}>{avatarError}</FieldError>
            </div>
            <Field className="gap-2">
              <FieldLabel htmlFor="settings-bio">个人简介</FieldLabel>
              <Textarea
                id="settings-bio"
                value={bio}
                maxLength={160}
                className="min-h-24 resize-none"
                onChange={(event) => {
                  setBio(event.target.value);
                  setSaved(false);
                }}
              />
            </Field>
            <div className="border-t pt-6">
              <ThemeColorPicker />
            </div>
          </FieldGroup>
          <div className="flex items-center justify-end gap-4">
            {saved && (
              <span role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check aria-hidden="true" className="size-4" />
                已保存
              </span>
            )}
            <Button type="submit" disabled={avatarPending}>
              保存修改
            </Button>
          </div>
        </form>
      </div>
    </ForumColumn>
  );
};
