import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import * as React from 'react';

import { validateNewPassword, validatePasswordConfirmation } from './password-rules';

const copy = {
  'zh-CN': {
    newPassword: '新密码',
    confirmation: '确认新密码',
    hint: '至少 9 个字符，包含英文字母和数字。',
    required: '请输入新密码。',
    length: '新密码至少需要 9 个字符。',
    letter: '新密码需要包含英文字母。',
    number: '新密码需要包含数字。',
    confirmationRequired: '请再次输入新密码。',
    mismatch: '两次输入的密码不一致。',
  },
  'en-US': {
    newPassword: 'New password',
    confirmation: 'Confirm new password',
    hint: 'Use at least 9 characters, including an English letter and a number.',
    required: 'Enter a new password.',
    length: 'Enter at least 9 characters.',
    letter: 'Include an English letter.',
    number: 'Include a number.',
    confirmationRequired: 'Enter your new password again.',
    mismatch: 'The passwords do not match.',
  },
};

interface NewPasswordErrors {
  password?: ReturnType<typeof validateNewPassword>;
  confirmation?: ReturnType<typeof validatePasswordConfirmation>;
}

export function useNewPasswordFields() {
  const [errors, setErrors] = React.useState<NewPasswordErrors>({});
  const attempted = React.useRef(false);

  function read(form: HTMLFormElement) {
    const values = new FormData(form);
    const value = String(values.get('newPassword') ?? '');
    const confirmation = String(values.get('confirmPassword') ?? '');
    const errors: NewPasswordErrors = {
      password: validateNewPassword(value),
      confirmation: validatePasswordConfirmation(value, confirmation),
    };
    return { value, confirmation, errors };
  }

  function validate(form: HTMLFormElement, focus = true) {
    attempted.current = true;
    const { value, errors } = read(form);
    setErrors(errors);
    if (!errors.password && !errors.confirmation) return value;
    if (focus) {
      const name = errors.password ? 'newPassword' : 'confirmPassword';
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) field.focus();
    }
  }

  function revalidate(event: React.FormEvent<HTMLFormElement>) {
    const { confirmation, errors } = read(event.currentTarget);
    if (attempted.current || confirmation) setErrors(errors);
  }

  function clear(form: HTMLFormElement) {
    attempted.current = false;
    form.reset();
    setErrors({});
  }

  return { errors, validate, revalidate, clear };
}

interface NewPasswordFieldsProps {
  errors: NewPasswordErrors;
  serverError?: string;
  disabled?: boolean;
  language?: keyof typeof copy;
}

export const NewPasswordFields: React.FC<NewPasswordFieldsProps> = ({
  errors,
  serverError,
  disabled,
  language = 'zh-CN',
}) => {
  const id = React.useId();
  const text = copy[language];
  const passwordError = errors.password ? text[errors.password] : serverError;
  const confirmationError =
    errors.confirmation === 'required' ? text.confirmationRequired : text.mismatch;

  return (
    <>
      <Field data-invalid={Boolean(passwordError)}>
        <FieldLabel htmlFor={`${id}-new`}>{text.newPassword}</FieldLabel>
        <Input
          id={`${id}-new`}
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          disabled={disabled}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? `${id}-hint ${id}-new-error` : `${id}-hint`}
        />
        <FieldDescription id={`${id}-hint`}>{text.hint}</FieldDescription>
        <FieldError id={`${id}-new-error`}>{passwordError}</FieldError>
      </Field>
      <Field data-invalid={Boolean(errors.confirmation)}>
        <FieldLabel htmlFor={`${id}-confirm`}>{text.confirmation}</FieldLabel>
        <Input
          id={`${id}-confirm`}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          disabled={disabled}
          aria-invalid={Boolean(errors.confirmation)}
          aria-describedby={errors.confirmation ? `${id}-confirm-error` : undefined}
        />
        <FieldError id={`${id}-confirm-error`}>
          {errors.confirmation && confirmationError}
        </FieldError>
      </Field>
    </>
  );
};
