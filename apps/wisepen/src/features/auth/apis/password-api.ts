import { requestVoid } from '@wisepen/auth';

export function changePassword(oldPassword: string, newPassword: string, signal: AbortSignal) {
  return requestVoid('/auth/changePassword', {
    method: 'POST',
    body: { oldPassword, newPassword },
    signal,
  });
}

export function sendResetMail(username: string) {
  return requestVoid('/auth/sendResetMail', {
    method: 'POST',
    body: { username },
  });
}

export function resetPassword(token: string, newPassword: string) {
  return requestVoid('/auth/resetPassword', {
    method: 'POST',
    body: { token, newPassword },
  });
}
