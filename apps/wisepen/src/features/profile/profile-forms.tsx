import { ApiError, isSessionScopeCurrent, useSessionCanAct } from '@wisepen/auth';
import { Button } from '@wisepen/base-components/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wisepen/base-components/components/dialog';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@wisepen/base-components/components/native-select';
import type { ProfileDetails, ProfileGroup, ProfilePatch } from '@wisepen/bff/profile';
import * as React from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';

import { useLanguage } from '@/lib/appearance-preferences';

import {
  type ProfileFormCopy,
  profileFormCopy,
  type ProfileFormFeedback,
} from './profile-form-copy';
import {
  assessProfileDraft,
  canEditProfileField,
  degreeOptions,
  editProfileField,
  matchesProfilePatch,
  type ProfileDraft,
  profileDraftValue,
  type ProfileField,
  type ProfileFieldError,
  profileInputValue,
  rebaseProfileDraft,
  sexOptions,
  visibleProfileFields,
} from './profile-form-data';
import { ProfileSaveError } from './profile-query';

type PendingRead = { kind: 'save'; patch: ProfilePatch } | { kind: 'permission' };

interface GroupState {
  draft?: ProfileDraft;
  feedback?: ProfileFormFeedback;
  pendingRead?: PendingRead;
  showErrors?: boolean;
}

interface ProfileActivity {
  group: ProfileGroup;
  kind: 'save' | 'read';
}

interface ProfileFormsProps {
  scope: number;
  profile: ProfileDetails;
  canWrite: boolean;
  saveProfile: (
    group: ProfileGroup,
    patch: ProfilePatch,
    expectedProfile: ProfileDetails
  ) => Promise<ProfileDetails>;
  refreshProfile: () => Promise<ProfileDetails>;
}

function getWriteFailure(error: unknown, patch: ProfilePatch): Partial<GroupState> {
  if (error instanceof ProfileSaveError) {
    const { kind } = error;
    if (kind === 'written' || kind === 'unknown') {
      return { feedback: kind, pendingRead: { kind: 'save', patch } };
    }
    if (kind === 'conflict') return { feedback: kind };
  }
  if (error instanceof ApiError) {
    if (error.kind === 'unauthorized') return { feedback: 'unauthorized' };
    if (error.code === 1222 || error.code === 3311) {
      return { feedback: 'verification', pendingRead: { kind: 'permission' } };
    }
    if (error.kind === 'forbidden' || error.code === 1221 || error.code === 1231) {
      return { feedback: 'permission', pendingRead: { kind: 'permission' } };
    }
  }
  return { feedback: 'refused' };
}

function fieldOptions(field: ProfileField) {
  if (field === 'sex') return sexOptions;
  if (field === 'degreeLevel') return degreeOptions;
  return;
}

function displayFieldValue(field: ProfileField, value: string, copy: ProfileFormCopy) {
  if (!value.trim()) return copy.empty;
  const options = fieldOptions(field);
  if (!options) return value;
  const option = options.find((item) => item === value);
  return option ? copy.options[option] : copy.unrecognized;
}

interface ProfileEditorFieldProps {
  field: ProfileField;
  current: string;
  value: string;
  copy: ProfileFormCopy;
  editable: boolean;
  disabled: boolean;
  review: boolean;
  error?: ProfileFieldError;
  onChange: (input: string) => void;
}

const ProfileEditorField: React.FC<ProfileEditorFieldProps> = ({
  field,
  current,
  value,
  copy,
  editable,
  disabled,
  review,
  error,
  onChange,
}) => {
  const id = React.useId();
  const options = fieldOptions(field);
  const selected = options?.find((option) => option === value) ?? '';
  const inputProps = {
    id,
    name: field,
    disabled,
    'aria-invalid': Boolean(error),
    'aria-describedby':
      [review ? `${id}-current` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') ||
      undefined,
  };

  if (!editable) {
    return (
      <div className="min-w-0 text-sm">
        <p className="font-medium">{copy.fields[field]}</p>
        <p className="mt-1 break-words">{displayFieldValue(field, current, copy)}</p>
        <p className="text-xs text-muted-foreground">{copy.readOnly}</p>
        {review && (
          <p className="mt-1 break-words text-xs text-muted-foreground">
            {copy.draftValue} · {displayFieldValue(field, value, copy)}
          </p>
        )}
      </div>
    );
  }
  return (
    <Field className="min-w-0" data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{copy.fields[field]}</FieldLabel>
      {options ? (
        <NativeSelect
          {...inputProps}
          className="w-full"
          value={selected}
          onChange={(event) => onChange(event.currentTarget.value)}
        >
          <NativeSelectOption value="" disabled>
            {value && !selected ? copy.unrecognized : copy.select}
          </NativeSelectOption>
          {options.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {copy.options[option]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        <Input
          {...inputProps}
          inputMode={field === 'enrollmentYear' ? 'numeric' : undefined}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      )}
      {review && (
        <FieldDescription id={`${id}-current`} className="break-words">
          {copy.currentValue} · {displayFieldValue(field, current, copy)}
        </FieldDescription>
      )}
      {error && <FieldError id={`${id}-error`}>{copy.errors[error]}</FieldError>}
    </Field>
  );
};

interface ProfileFormGroupProps {
  activity: ProfileActivity | null;
  canAct: boolean;
  copy: ProfileFormCopy;
  group: ProfileGroup;
  profile: ProfileDetails;
  state: GroupState;
  writesPaused: boolean;
  onUpdate: (update: (previous: GroupState) => GroupState) => void;
  onSave: (patch: ProfilePatch) => Promise<void>;
  onRefresh: () => Promise<void>;
}

const ProfileFormGroup: React.FC<ProfileFormGroupProps> = ({
  activity,
  canAct,
  copy,
  group,
  profile,
  state: { draft, feedback, pendingRead, showErrors },
  writesPaused,
  onUpdate,
  onSave,
  onRefresh,
}) => {
  const titleId = React.useId();
  const restoreFocus = React.useRef(false);
  const editing = Boolean(draft);
  const busy = activity?.group === group;
  const fields = visibleProfileFields(group, profile.identityType);
  const { patch, errors, needsReview, hasChanges } = assessProfileDraft(group, profile, draft);
  const review = Boolean(
    draft && (needsReview.length || feedback === 'mismatch' || feedback === 'conflict')
  );

  const focusEditor = React.useCallback((form: HTMLFormElement | null) => {
    if (!form) return;
    form.querySelector<HTMLElement>('input:enabled, select:enabled')?.focus();
    return () => {
      restoreFocus.current =
        form.contains(document.activeElement) || document.activeElement === document.body;
    };
  }, []);
  const focusTrigger = React.useCallback((button: HTMLButtonElement | null) => {
    if (button && restoreFocus.current) {
      restoreFocus.current = false;
      if (document.activeElement === document.body) button.focus();
    }
  }, []);

  const cancel = () => {
    onUpdate((previous) =>
      previous.pendingRead ? { pendingRead: previous.pendingRead, feedback: previous.feedback } : {}
    );
  };

  const refreshButton = pendingRead ? (
    <Button
      type="button"
      variant="outline"
      disabled={!canAct || Boolean(activity)}
      onClick={() => void onRefresh()}
    >
      {busy ? copy.refreshing : copy.refresh}
    </Button>
  ) : null;

  if (!fields.length) {
    return hasChanges || pendingRead ? (
      <div className="grid justify-items-start gap-2 rounded-lg border p-4 text-sm">
        <p>{copy.hiddenDraft}</p>
        {feedback && <p aria-live="polite">{copy.feedback[feedback]}</p>}
        <div className="flex flex-wrap gap-2">
          {hasChanges && (
            <Button type="button" variant="outline" disabled={busy} onClick={cancel}>
              {copy.discard}
            </Button>
          )}
          {refreshButton}
        </div>
      </div>
    ) : null;
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canAct || activity || writesPaused || review) return;
    const [invalidField] = Object.keys(errors);
    if (invalidField) {
      onUpdate((previous) => ({ ...previous, showErrors: true }));
      const input = event.currentTarget.elements.namedItem(invalidField);
      if (input instanceof HTMLElement) input.focus();
      return;
    }
    if (Object.keys(patch).length) void onSave(patch);
  };

  return (
    <section
      aria-labelledby={titleId}
      className="grid min-w-0 content-start gap-3 rounded-lg border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={titleId} className="font-medium">
          {group === 'account'
            ? copy.account
            : profile.identityType === 1
              ? copy.student
              : copy.teacher}
        </h3>
        {!editing && fields.some((field) => canEditProfileField(profile, field)) && (
          <Button
            ref={focusTrigger}
            type="button"
            variant="outline"
            size="sm"
            disabled={!canAct || busy || Boolean(pendingRead)}
            onClick={() =>
              onUpdate(() => ({ draft: { identityType: profile.identityType, edits: {} } }))
            }
          >
            {copy.edit}
          </Button>
        )}
      </div>
      {draft ? (
        <form ref={focusEditor} method="post" onSubmit={submit} className="grid gap-3">
          <div className="grid gap-3">
            {fields.map((field) => (
              <ProfileEditorField
                key={field}
                field={field}
                current={profileInputValue(profile[field])}
                value={profileDraftValue(draft.edits[field], profile[field])}
                copy={copy}
                editable={canEditProfileField(profile, field)}
                disabled={!canAct || busy || Boolean(pendingRead)}
                review={
                  needsReview.includes(field) ||
                  (feedback === 'mismatch' && Boolean(draft.edits[field]))
                }
                error={showErrors ? errors[field] : undefined}
                onChange={(input) =>
                  onUpdate((previous) =>
                    previous.draft
                      ? {
                          ...previous,
                          draft: editProfileField(previous.draft, field, profile[field], input),
                        }
                      : previous
                  )
                }
              />
            ))}
          </div>
          {review && (
            <div className="grid justify-items-start gap-2 text-sm">
              <p>{copy.reviewDescription}</p>
              <Button
                type="button"
                variant="outline"
                disabled={!canAct || busy || Boolean(pendingRead)}
                onClick={() =>
                  onUpdate((previous) => ({
                    draft: rebaseProfileDraft(group, profile, previous.draft ?? draft),
                  }))
                }
              >
                {copy.review}
              </Button>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={!canAct || !hasChanges || Boolean(activity) || writesPaused || review}
            >
              {busy && activity.kind === 'save' ? copy.saving : copy.save}
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={cancel}>
              {copy.cancel}
            </Button>
            {refreshButton}
          </div>
        </form>
      ) : (
        <>
          <dl className="grid gap-3 text-sm">
            {fields.map((field) => (
              <div key={field} className="min-w-0">
                <dt className="font-medium">{copy.fields[field]}</dt>
                <dd className="mt-1 break-words">
                  {displayFieldValue(field, profileInputValue(profile[field]), copy)}
                </dd>
              </div>
            ))}
          </dl>
          {refreshButton}
        </>
      )}
      <div aria-live="polite">
        {feedback && <p className="text-sm text-muted-foreground">{copy.feedback[feedback]}</p>}
      </div>
    </section>
  );
};

const profileGroups = ['account', 'academic'] as const;

export const ProfileForms: React.FC<ProfileFormsProps> = ({
  scope,
  profile,
  canWrite,
  saveProfile,
  refreshProfile,
}) => {
  const language = useLanguage();
  const copy = profileFormCopy[language];
  const titleId = React.useId();
  const canAct = useSessionCanAct();
  const active = React.useRef(false);
  const [activity, setActivity] = React.useState<ProfileActivity | null>(null);
  const [groups, setGroups] = React.useState<Record<ProfileGroup, GroupState>>({
    account: {},
    academic: {},
  });
  const dirty = profileGroups.some(
    (group) => assessProfileDraft(group, profile, groups[group].draft).hasChanges
  );
  const hasPendingRead = profileGroups.some((group) => Boolean(groups[group].pendingRead));
  const writesPaused = !canWrite || hasPendingRead;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname && isSessionScopeCurrent(scope)
  );
  useBeforeUnload((event) => {
    if (dirty && isSessionScopeCurrent(scope)) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  const updateGroup = (group: ProfileGroup, update: (previous: GroupState) => GroupState) => {
    setGroups((previous) => ({ ...previous, [group]: update(previous[group]) }));
  };

  const save = async (group: ProfileGroup, patch: ProfilePatch) => {
    if (!canAct || active.current || writesPaused || !isSessionScopeCurrent(scope)) return;
    active.current = true;
    setActivity({ group, kind: 'save' });
    updateGroup(group, (previous) => ({ ...previous, feedback: undefined }));
    try {
      const saved = await saveProfile(group, patch, profile);
      if (!isSessionScopeCurrent(scope)) return;
      updateGroup(group, (previous) =>
        matchesProfilePatch(saved, patch)
          ? { feedback: 'saved' }
          : { ...previous, feedback: 'mismatch' }
      );
    } catch (error: unknown) {
      if (!isSessionScopeCurrent(scope)) return;
      if (error instanceof ApiError && error.kind === 'cancelled') return;
      updateGroup(group, (previous) => ({ ...previous, ...getWriteFailure(error, patch) }));
    } finally {
      active.current = false;
      if (isSessionScopeCurrent(scope)) setActivity(null);
    }
  };

  const refresh = async (group: ProfileGroup) => {
    const { pendingRead } = groups[group];
    if (!pendingRead || !canAct || active.current || !isSessionScopeCurrent(scope)) return;
    active.current = true;
    setActivity({ group, kind: 'read' });
    try {
      const current = await refreshProfile();
      if (!isSessionScopeCurrent(scope)) return;
      updateGroup(group, (previous) => {
        if (pendingRead.kind === 'permission') {
          return { ...previous, pendingRead: undefined, feedback: 'permissionsRead' };
        }
        return matchesProfilePatch(current, pendingRead.patch)
          ? { feedback: 'confirmed' }
          : { ...previous, pendingRead: undefined, feedback: 'mismatch' };
      });
    } catch (error: unknown) {
      if (!isSessionScopeCurrent(scope)) return;
      if (error instanceof ApiError && error.kind === 'cancelled') return;
      updateGroup(group, (previous) => ({ ...previous, feedback: 'readFailed' }));
    } finally {
      active.current = false;
      if (isSessionScopeCurrent(scope)) setActivity(null);
    }
  };

  if (profile.identityType !== 1 && profile.identityType !== 2 && !dirty && !hasPendingRead)
    return null;

  return (
    <section aria-labelledby={titleId} className="grid gap-3">
      <h2 id={titleId} className="text-lg font-semibold">
        {copy.title}
      </h2>
      <div className="grid items-start gap-3 md:grid-cols-2">
        {profileGroups.map((group) => (
          <ProfileFormGroup
            key={group}
            activity={activity}
            canAct={canAct}
            copy={copy}
            group={group}
            profile={profile}
            state={groups[group]}
            writesPaused={writesPaused}
            onUpdate={(update) => updateGroup(group, update)}
            onSave={(patch) => save(group, patch)}
            onRefresh={() => refresh(group)}
          />
        ))}
      </div>
      <Dialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
      >
        <DialogContent lang={language} showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{copy.leaveTitle}</DialogTitle>
            <DialogDescription>{copy.leaveDescription}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (blocker.state === 'blocked') blocker.reset();
              }}
            >
              {copy.keep}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (blocker.state === 'blocked') blocker.proceed();
              }}
            >
              {copy.discard}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
