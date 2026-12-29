import { requestVoid } from '@wisepen/auth';

export function registerAccount(
  username: string,
  password: string,
  inviteCode: string,
  signal: AbortSignal
) {
  return requestVoid('/auth/register', {
    method: 'POST',
    body: { username, password, ...(inviteCode ? { inviteCode } : {}) },
    signal,
  });
}
