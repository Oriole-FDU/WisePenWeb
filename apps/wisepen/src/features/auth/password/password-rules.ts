export function validateNewPassword(value: string) {
  if (!value) return 'required';
  if (value.length < 9) return 'length';
  if (!/[a-z]/i.test(value)) return 'letter';
  if (!/[0-9]/.test(value)) return 'number';
}

export function validatePasswordConfirmation(value: string, confirmation: string) {
  if (!confirmation) return 'required';
  if (value !== confirmation) return 'mismatch';
}
