import { z } from 'zod';

import type { ProfileRequest } from './types';

const emailPattern = /^[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;
const emailInput = z.string().trim().toLowerCase().regex(emailPattern);
const tokenInput = z.string().refine((value) => value.trim().length > 0);

export function normalizeVerificationEmail(input: string) {
  return emailInput.safeParse(input).data;
}

export function createEmailVerificationApi(request: ProfileRequest) {
  return {
    async initiateEmailVerify(input: string, signal?: AbortSignal) {
      const email = normalizeVerificationEmail(input);
      if (!email) throw new TypeError('invalid-input');
      await request('/user/verify/initiateEmailVerify', z.null(), {
        method: 'POST',
        params: { email },
        signal,
      });
    },
    async confirmEmailVerification(input: string, signal?: AbortSignal) {
      const token = tokenInput.safeParse(input);
      if (!token.success) throw new TypeError('invalid-input');
      await request('/user/verify/checkEmailVerify', z.null(), {
        method: 'GET',
        params: { token: token.data },
        signal,
      });
    },
  };
}
