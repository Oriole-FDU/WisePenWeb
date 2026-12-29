import { z } from 'zod';

import type { ProfileRequest } from './types';

interface CampusCredentials {
  account: string;
  password: string;
}

export interface CampusQrChallenge {
  id: string;
  src: string;
  expiresAt?: number;
}

export interface CampusTask {
  providerCode: string;
  userId: string;
  taskId: string;
  state: string;
  qr: CampusQrChallenge | null;
}

export interface CampusVerificationApi {
  initiateCampusVerification(input: CampusCredentials, signal?: AbortSignal): Promise<CampusTask>;
  checkCampusVerification(taskId: string, signal?: AbortSignal): Promise<CampusTask>;
}

const providerCode = 'FUDAN';
const nonblank = z.string().refine((value) => Boolean(value.trim()));
const taskSchema = z.object({
  providerCode: nonblank,
  userId: z.string().regex(/^[1-9]\d*$/),
  taskId: nonblank,
  state: nonblank,
  challenge: z.unknown().optional(),
});
const pngBase64 = z
  .base64()
  .min(44)
  .max(1_400_000)
  .refine((value) => {
    try {
      const header = atob(value.slice(0, 32));
      if (!header.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR') || header.length !== 24) {
        return false;
      }
      const dimensions = new DataView(Uint8Array.from(header, (byte) => byte.charCodeAt(0)).buffer);
      const width = dimensions.getUint32(16);
      const height = dimensions.getUint32(20);
      return width > 0 && width <= 2048 && height > 0 && height <= 2048;
    } catch {
      return false;
    }
  });
const challengeSchema = z.object({
  challengeId: nonblank,
  type: z.literal('QR_SCAN'),
  completionMode: z.literal('OUT_OF_BAND'),
  expireAt: z.int().positive().nullish(),
  artifacts: z.array(z.object({ name: z.string() }).passthrough()),
});
const qrSchema = z.object({
  mediaType: z.literal('image/png'),
  encoding: z.literal('BASE64'),
  content: pngBase64,
});

function readQr(value: unknown): CampusQrChallenge | null {
  const challenge = challengeSchema.safeParse(value).data;
  if (!challenge) return null;
  const artifacts = challenge.artifacts.filter(({ name }) => name === 'qrCode');
  if (artifacts.length !== 1) return null;
  const qr = qrSchema.safeParse(artifacts[0]).data;
  if (!qr) return null;
  return {
    id: challenge.challengeId,
    src: `data:image/png;base64,${qr.content}`,
    expiresAt: challenge.expireAt ?? undefined,
  };
}

function toCampusTask({ challenge, ...task }: z.infer<typeof taskSchema>): CampusTask {
  return { ...task, qr: task.state === 'CHALLENGE_REQUIRED' ? readQr(challenge) : null };
}

export function createLegacyCampusVerificationApi(request: ProfileRequest): CampusVerificationApi {
  return {
    async initiateCampusVerification(input, signal) {
      const account = input.account.trim();
      if (!account || !input.password.trim()) throw new TypeError('invalid-input');
      const task = await request('/user/verify/initiateCampusClassicIdentityVerify', taskSchema, {
        method: 'POST',
        body: { providerCode, inputs: { account, password: input.password } },
        signal,
      });
      return toCampusTask(task);
    },
    async checkCampusVerification(taskId, signal) {
      if (!taskId.trim()) throw new TypeError('invalid-input');
      const task = await request('/user/verify/checkCampusClassicIdentityVerify', taskSchema, {
        params: { providerCode, taskId },
        signal,
      });
      return toCampusTask(task);
    },
  };
}
