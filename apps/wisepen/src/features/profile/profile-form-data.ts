import type { ProfileDetails, ProfileGroup, ProfilePatch } from '@wisepen/bff/profile';

const profileFormFields = {
  account: ['nickname', 'realName'],
  academic: [
    'sex',
    'university',
    'college',
    'major',
    'className',
    'enrollmentYear',
    'degreeLevel',
    'academicTitle',
  ],
} as const satisfies Record<ProfileGroup, readonly (keyof ProfilePatch)[]>;

export type ProfileField = (typeof profileFormFields)[ProfileGroup][number];
export type ProfileValue = ProfileDetails[ProfileField];

export const sexOptions = ['MALE', 'FEMALE', 'UNKNOWN'] as const;
export const degreeOptions = ['UNDERGRADUATE', 'MASTER', 'DOCTOR', 'UNKNOWN'] as const;

interface ProfileFieldEdit {
  original: ProfileValue;
  input: string;
}

export interface ProfileDraft {
  identityType: ProfileDetails['identityType'];
  edits: Partial<Record<ProfileField, ProfileFieldEdit>>;
}

export type ProfileFieldError = 'clear' | 'year' | 'option';

export function visibleProfileFields(group: ProfileGroup, identityType: number | null) {
  if (identityType !== 1 && identityType !== 2) return [];
  return profileFormFields[group].filter((field) => {
    if (field === 'academicTitle') return identityType === 2;
    if (
      field === 'major' ||
      field === 'className' ||
      field === 'enrollmentYear' ||
      field === 'degreeLevel'
    ) {
      return identityType === 1;
    }
    return true;
  });
}

export function canEditProfileField(profile: ProfileDetails, field: ProfileField) {
  return profile.userStatus === 'NORMAL' && profile.readonlyFields?.includes(field) === false;
}

export function profileInputValue(value: ProfileValue) {
  return value === null ? '' : String(value);
}

function matchesValue(input: string, value: ProfileValue) {
  const trimmed = input.trim();
  return (
    input === profileInputValue(value) ||
    (typeof value === 'number'
      ? /^[0-9]+$/.test(trimmed) && Number(trimmed) === value
      : trimmed === (value ?? ''))
  );
}

export function profileDraftValue(edit: ProfileFieldEdit | undefined, current: ProfileValue) {
  return edit && (edit.original === current || !matchesValue(edit.input, edit.original))
    ? edit.input
    : profileInputValue(current);
}

export function editProfileField(
  draft: ProfileDraft,
  field: ProfileField,
  current: ProfileValue,
  input: string
): ProfileDraft {
  const edit = draft.edits[field];
  const original = edit && !matchesValue(edit.input, edit.original) ? edit.original : current;
  return { ...draft, edits: { ...draft.edits, [field]: { original, input } } };
}

function addProfileChange(
  patch: ProfilePatch,
  field: ProfileField,
  input: string
): ProfileFieldError | undefined {
  const value = input.trim();
  if (!value) return 'clear';
  if (field === 'enrollmentYear') {
    const year = Number(value);
    if (!/^[0-9]+$/.test(value) || year < 1 || year > 2_147_483_647) return 'year';
    patch.enrollmentYear = year;
  } else if (field === 'sex') {
    const sex = sexOptions.find((option) => option === value);
    if (!sex) return 'option';
    patch.sex = sex;
  } else if (field === 'degreeLevel') {
    const degree = degreeOptions.find((option) => option === value);
    if (!degree) return 'option';
    patch.degreeLevel = degree;
  } else {
    patch[field] = value;
  }
}

export function assessProfileDraft(
  group: ProfileGroup,
  profile: ProfileDetails,
  draft?: ProfileDraft
) {
  const patch: ProfilePatch = {};
  const errors: Partial<Record<ProfileField, ProfileFieldError>> = {};
  const needsReview: ProfileField[] = [];
  let hasChanges = false;
  if (!draft) return { patch, errors, needsReview, hasChanges };

  const visible = visibleProfileFields(group, profile.identityType);
  for (const field of profileFormFields[group]) {
    const edit = draft.edits[field];
    if (
      !edit ||
      matchesValue(edit.input, edit.original) ||
      matchesValue(edit.input, profile[field])
    )
      continue;
    hasChanges = true;
    if (
      !visible.includes(field) ||
      !canEditProfileField(profile, field) ||
      draft.identityType !== profile.identityType ||
      edit.original !== profile[field]
    ) {
      needsReview.push(field);
      continue;
    }
    const error = addProfileChange(patch, field, edit.input);
    if (error) errors[field] = error;
  }
  return { patch, errors, needsReview, hasChanges };
}

export function rebaseProfileDraft(
  group: ProfileGroup,
  profile: ProfileDetails,
  draft: ProfileDraft
): ProfileDraft {
  const edits: ProfileDraft['edits'] = {};
  for (const field of visibleProfileFields(group, profile.identityType)) {
    const edit = draft.edits[field];
    if (
      edit &&
      canEditProfileField(profile, field) &&
      !matchesValue(edit.input, edit.original) &&
      !matchesValue(edit.input, profile[field])
    ) {
      edits[field] = { input: edit.input, original: profile[field] };
    }
  }
  return { identityType: profile.identityType, edits };
}

export function matchesProfilePatch(profile: ProfileDetails, patch: ProfilePatch) {
  return Object.entries(patch).every(([field, value]) => profile[field as ProfileField] === value);
}
