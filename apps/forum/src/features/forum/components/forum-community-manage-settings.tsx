import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@wisepen/base-components/components/alert-dialog';
import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@wisepen/base-components/components/native-select';
import { Textarea } from '@wisepen/base-components/components/textarea';
import { Archive, Check, RotateCcw, Upload } from 'lucide-react';
import * as React from 'react';
import { useNavigate } from 'react-router';
import {
  AVATAR_ACCEPT,
  getPublicProfile,
  readAvatarAsDataUrl,
  validateAvatarFile,
} from '@/features/account';

import {
  canArchiveForumCommunity,
  canEditForumCommunity,
  canTransferForumCommunity,
  type ForumCommunity,
  type ForumCommunityCategoryId,
  type ForumCommunityFieldErrors,
  normalizeForumCommunityTags,
  useForumCommunityStore,
  validateForumCommunityDraft,
} from '../forum-community';
import { forumCommunityPath } from '../forum-routes';
import { useForumViewerId } from '../forum-viewer';
import { ForumCommunityAvatar } from './forum-community-avatar';
import {
  ForumCommunityCategoryField,
  ForumCommunityTagEditor,
} from './forum-community-form-fields';

interface ForumCommunityManageSettingsProps {
  community: ForumCommunity;
  isOwner: boolean;
}

function memberOptionLabel(uid: string): string {
  const profile = getPublicProfile(uid);
  if (!profile || profile.displayName === uid) return `@${uid}`;
  return `${profile.displayName}（@${uid}）`;
}

export const ForumCommunityManageSettings: React.FC<ForumCommunityManageSettingsProps> = ({
  community,
  isOwner,
}) => {
  const navigate = useNavigate();
  const viewerId = useForumViewerId();
  const updateCommunity = useForumCommunityStore((state) => state.updateCommunity);
  const setCommunityStatus = useForumCommunityStore((state) => state.setCommunityStatus);
  const transferOwnership = useForumCommunityStore((state) => state.transferOwnership);
  const idPrefix = React.useId();
  const avatarInputId = `${idPrefix}-avatar`;
  const nameId = `${idPrefix}-name`;
  const descriptionId = `${idPrefix}-description`;
  const avatarErrorId = `${avatarInputId}-error`;
  const transferSelectId = `${idPrefix}-new-owner`;
  const dangerTitleId = `${idPrefix}-danger`;
  const avatarInputRef = React.useRef<HTMLInputElement>(null);

  const [name, setName] = React.useState(community.name);
  const [categoryId, setCategoryId] = React.useState<ForumCommunityCategoryId>(
    community.categoryId,
  );
  const [description, setDescription] = React.useState(community.description);
  const [tags, setTags] = React.useState<string[]>([...community.tags]);
  const [avatar, setAvatar] = React.useState<string | undefined>(community.avatarUrl);
  const [avatarError, setAvatarError] = React.useState<string>();
  const [avatarPending, setAvatarPending] = React.useState(false);
  const [errors, setErrors] = React.useState<ForumCommunityFieldErrors>({});
  const [saved, setSaved] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string>();
  const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
  const [statusError, setStatusError] = React.useState<string>();
  const [transferDialogOpen, setTransferDialogOpen] = React.useState(false);
  const [newOwnerUid, setNewOwnerUid] = React.useState('');
  const [transferError, setTransferError] = React.useState<string>();
  const [actionMessage, setActionMessage] = React.useState<string>();

  const isActualOwner = isOwner && canEditForumCommunity(community, viewerId);
  const isArchived = community.status === 'archived';
  const transferCandidates = React.useMemo(() => {
    const seen = new Set<string>();
    return community.memberUids.filter((uid) => {
      if (!uid || uid === community.ownerUid || seen.has(uid)) return false;
      seen.add(uid);
      return true;
    });
  }, [community.memberUids, community.ownerUid]);
  const canChangeStatus =
    isActualOwner &&
    (isArchived ? true : canArchiveForumCommunity(community, viewerId));
  const canTransferOwnership =
    isActualOwner &&
    canTransferForumCommunity(community, viewerId) &&
    transferCandidates.length > 0;
  const normalizedTags = normalizeForumCommunityTags(tags);
  const dirty =
    name.trim() !== community.name ||
    description.trim() !== community.description ||
    categoryId !== community.categoryId ||
    normalizedTags.length !== community.tags.length ||
    normalizedTags.some((tag, index) => tag !== community.tags[index]) ||
    avatar !== community.avatarUrl;

  function clearSavedState() {
    setSaved(false);
    setSaveError(undefined);
  }

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !isActualOwner) return;

    clearSavedState();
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
      setAvatarError('图片读取失败，请重试');
    } finally {
      input.value = '';
      setAvatarPending(false);
    }
  }

  function handleRestoreAvatar() {
    if (!isActualOwner || !avatar) return;
    setAvatar(undefined);
    setAvatarError(undefined);
    clearSavedState();
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  }

  function openStatusDialog() {
    if (!canChangeStatus) return;
    setStatusError(undefined);
    setActionMessage(undefined);
    setStatusDialogOpen(true);
  }

  function handleStatusConfirm() {
    if (!canChangeStatus) return;
    const nextStatus = isArchived ? 'active' : 'archived';
    const updated = setCommunityStatus(community.id, viewerId, nextStatus);
    if (!updated) {
      setStatusError('状态更新失败，请稍后重试');
      return;
    }
    setStatusDialogOpen(false);
    setStatusError(undefined);
    setActionMessage(nextStatus === 'archived' ? '社区已归档' : '社区已恢复');
  }

  function openTransferDialog() {
    if (!canTransferOwnership) return;
    setNewOwnerUid('');
    setTransferError(undefined);
    setActionMessage(undefined);
    setTransferDialogOpen(true);
  }

  function handleTransferConfirm() {
    if (!canTransferOwnership || !newOwnerUid) return;
    const transferred = transferOwnership(community.id, viewerId, newOwnerUid);
    if (!transferred) {
      setTransferError('转让失败，请确认对方仍是社区成员后重试');
      return;
    }
    setTransferDialogOpen(false);
    navigate(forumCommunityPath(community.slug));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isActualOwner) return;

    clearSavedState();
    const draft = {
      name,
      description,
      categoryId,
      tags,
    };
    const validationErrors = validateForumCommunityDraft(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const nextName = name.trim();
    const nextDescription = description.trim();
    const nextTags = normalizeForumCommunityTags(tags);
    const updated = updateCommunity(community.id, viewerId, {
      name: nextName,
      description: nextDescription,
      categoryId,
      tags: nextTags,
      avatarUrl: avatar,
    });
    if (!updated) {
      setSaveError('保存失败，请稍后重试');
      return;
    }

    setName(nextName);
    setDescription(nextDescription);
    setTags(nextTags);
    setSaved(true);
  }

  return (
    <div>
      {!isActualOwner && (
        <p
          role="note"
          className="m-0 mb-5 rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground"
        >
          只有社区拥有者可以修改社区设置、归档或转让所有权。
        </p>
      )}

      <form onSubmit={handleSubmit} autoComplete="off">
        <div>
          <h2 className="m-0 text-base font-semibold text-foreground">社区资料</h2>
          <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
            这些信息会展示在社区主页和发现页。
          </p>
        </div>

        <FieldGroup className="mt-4 gap-5">
          <Field className="gap-2" data-invalid={Boolean(avatarError)}>
            <FieldLabel htmlFor={avatarInputId}>社区头像</FieldLabel>
            <div className="flex items-center gap-3">
              <ForumCommunityAvatar
                community={{
                  id: community.id,
                  name: name.trim() || community.name,
                  avatarUrl: avatar,
                }}
                size="lg"
                className="size-14"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={avatarInputRef}
                    id={avatarInputId}
                    type="file"
                    accept={AVATAR_ACCEPT}
                    disabled={!isActualOwner || avatarPending}
                    aria-busy={avatarPending}
                    aria-invalid={Boolean(avatarError)}
                    aria-describedby={avatarError ? avatarErrorId : undefined}
                    className="sr-only"
                    onChange={(event) => void handleAvatarChange(event)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!isActualOwner || avatarPending}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Upload aria-hidden="true" />
                    {avatarPending ? '读取中…' : avatar ? '更换头像' : '上传头像'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!isActualOwner || avatarPending || !avatar}
                    onClick={handleRestoreAvatar}
                  >
                    <RotateCcw aria-hidden="true" />
                    恢复名称首字
                  </Button>
                </div>
                <FieldDescription className="mt-1.5 text-xs">
                  图片不超过 2MB，保存后生效。
                </FieldDescription>
              </div>
            </div>
            <FieldError id={avatarErrorId}>{avatarError}</FieldError>
          </Field>

          <Field className="gap-2" data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor={nameId}>社区名称</FieldLabel>
            <Input
              id={nameId}
              value={name}
              maxLength={24}
              disabled={!isActualOwner}
              aria-invalid={Boolean(errors.name)}
              onChange={(event) => {
                setName(event.target.value);
                clearSavedState();
                setErrors((current) => ({ ...current, name: undefined }));
              }}
            />
            <FieldError>{errors.name}</FieldError>
          </Field>

          <FieldSet
            disabled={!isActualOwner}
            inert={!isActualOwner ? true : undefined}
            className={
              isActualOwner
                ? 'm-0 min-w-0 border-0 p-0'
                : 'm-0 min-w-0 border-0 p-0 opacity-60'
            }
          >
            <ForumCommunityCategoryField
              value={categoryId}
              disabled={!isActualOwner}
              error={errors.categoryId}
              onChange={(value) => {
                if (!isActualOwner) return;
                setCategoryId(value);
                clearSavedState();
                setErrors((current) => ({ ...current, categoryId: undefined }));
              }}
            />
          </FieldSet>

          <Field className="gap-2" data-invalid={Boolean(errors.description)}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor={descriptionId}>简短简介</FieldLabel>
              <span className="text-xs text-muted-foreground tabular-nums">
                {description.length}/120
              </span>
            </div>
            <Textarea
              id={descriptionId}
              value={description}
              maxLength={120}
              disabled={!isActualOwner}
              className="min-h-24 resize-none"
              aria-invalid={Boolean(errors.description)}
              onChange={(event) => {
                setDescription(event.target.value);
                clearSavedState();
                setErrors((current) => ({ ...current, description: undefined }));
              }}
            />
            <FieldError>{errors.description}</FieldError>
          </Field>

          <FieldSet
            disabled={!isActualOwner}
            inert={!isActualOwner ? true : undefined}
            className={
              isActualOwner
                ? 'm-0 min-w-0 border-0 p-0'
                : 'm-0 min-w-0 border-0 p-0 opacity-60'
            }
          >
            <ForumCommunityTagEditor
              tags={tags}
              disabled={!isActualOwner}
              error={errors.tags}
              onChange={(nextTags) => {
                if (!isActualOwner) return;
                setTags(nextTags);
                clearSavedState();
                setErrors((current) => ({ ...current, tags: undefined }));
              }}
            />
          </FieldSet>
        </FieldGroup>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t pt-5">
          {saved && (
            <span
              role="status"
              className="flex items-center gap-1.5 text-sm text-muted-foreground"
            >
              <Check aria-hidden="true" className="size-4" />
              已保存
            </span>
          )}
          {saveError && (
            <span role="alert" className="text-sm text-destructive">
              {saveError}
            </span>
          )}
          <Button type="submit" disabled={!isActualOwner || !dirty || avatarPending}>
            保存修改
          </Button>
        </div>
      </form>

      <section aria-labelledby={dangerTitleId} className="mt-10 border-t pt-6">
        <h2 id={dangerTitleId} className="m-0 text-base font-semibold text-foreground">
          危险操作
        </h2>
        <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
          这些操作会影响社区状态或所有权，请确认后再继续。
        </p>

        <div className="mt-4 divide-y divide-border rounded-xl bg-card px-4 ring-1 ring-foreground/10">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-semibold text-foreground">
                {isArchived ? '恢复社区' : '归档社区'}
              </h3>
              <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
                {isArchived
                  ? '恢复后社区会重新开放互动。'
                  : '归档后社区内容保持只读，可随时恢复。'}
              </p>
            </div>
            <Button
              type="button"
              variant={isArchived ? 'outline' : 'destructive'}
              size="sm"
              disabled={!canChangeStatus}
              onClick={openStatusDialog}
            >
              {isArchived ? (
                <RotateCcw aria-hidden="true" />
              ) : (
                <Archive aria-hidden="true" />
              )}
              {isArchived ? '恢复社区' : '归档社区'}
            </Button>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-semibold text-foreground">转让所有权</h3>
              <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
                {isArchived
                  ? '请先恢复社区再转让所有权。'
                  : transferCandidates.length === 0
                    ? '暂无其他成员可以接手。'
                    : '转让后你会保留普通成员身份，但不再拥有管理权限。'}
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={!canTransferOwnership}
              onClick={openTransferDialog}
            >
              转让所有权
            </Button>
          </div>
        </div>

        {actionMessage && (
          <p role="status" className="m-0 mt-3 text-sm text-muted-foreground">
            {actionMessage}
          </p>
        )}
      </section>

      <AlertDialog
        open={statusDialogOpen}
        onOpenChange={(open) => {
          setStatusDialogOpen(open);
          if (!open) setStatusError(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isArchived ? '恢复这个社区？' : '归档这个社区？'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isArchived
                ? '恢复后社区会重新出现在发现页，成员可以继续发帖、评论和加入。'
                : '归档后社区内容保持只读，成员无法继续发帖或加入；你可以在设置中随时恢复。'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {statusError && (
            <p role="alert" className="m-0 text-sm text-destructive">
              {statusError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant={isArchived ? 'default' : 'destructive'}
              disabled={!canChangeStatus}
              onClick={handleStatusConfirm}
            >
              {isArchived ? '确认恢复' : '确认归档'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={transferDialogOpen}
        onOpenChange={(open) => {
          setTransferDialogOpen(open);
          if (!open) setTransferError(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>转让社区所有权？</AlertDialogTitle>
            <AlertDialogDescription>
              选择一位成员接手社区。转让后你会保留成员身份，但不再拥有管理权限。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Field className="gap-2" data-invalid={Boolean(transferError)}>
            <FieldLabel htmlFor={transferSelectId}>新的拥有者</FieldLabel>
            <NativeSelect
              id={transferSelectId}
              value={newOwnerUid}
              className="w-full"
              onChange={(event) => {
                setNewOwnerUid(event.target.value);
                setTransferError(undefined);
              }}
            >
              <NativeSelectOption value="">选择成员</NativeSelectOption>
              {transferCandidates.map((uid) => (
                <NativeSelectOption key={uid} value={uid}>
                  {memberOptionLabel(uid)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          {transferError && (
            <p role="alert" className="m-0 text-sm text-destructive">
              {transferError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={!canTransferOwnership || !newOwnerUid}
              onClick={handleTransferConfirm}
            >
              确认转让
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
