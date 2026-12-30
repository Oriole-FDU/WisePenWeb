import type { CampusQrChallenge, CampusTask, ProfileDetails } from '@wisepen/bff/profile';

export interface CampusAttempt {
  taskId: string;
  expiresAt: number;
}

export type CampusProgress =
  { status: 'queued' | 'pending' } | { status: 'scan'; qr: CampusQrChallenge };

interface CampusPollingOptions {
  attempt: CampusAttempt;
  userId: string;
  signal: AbortSignal;
  initial?: CampusTask;
  check: (taskId: string, signal: AbortSignal) => Promise<CampusTask> | undefined;
  onProgress: (progress: CampusProgress) => void;
}

type CampusOutcome = 'success' | 'failed' | 'expired' | 'unsupported' | 'mismatch';

const pollInterval = 2000;
// 复旦扩展服务的任务记录保留五分钟。
export const campusTaskLifetime = 5 * 60_000;

function waitForCheck(signal: AbortSignal, interval: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(done, interval);
    function done() {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    }
    signal.addEventListener('abort', done, { once: true });
  });
}

export async function pollCampusVerification({
  attempt,
  userId,
  signal,
  initial,
  check,
  onProgress,
}: CampusPollingOptions): Promise<CampusOutcome> {
  const { taskId, expiresAt } = attempt;
  let task = initial;
  let checked = false;
  for (;;) {
    signal.throwIfAborted();
    if (task) {
      if (task.providerCode !== 'FUDAN' || task.userId !== userId || task.taskId !== taskId) {
        return 'mismatch';
      }
      switch (task.state) {
        case 'FAILED':
          return 'failed';
        case 'EXPIRED':
          return 'expired';
        case 'SUCCESS':
          if (checked) return 'success';
          onProgress({ status: 'pending' });
          break;
        case 'QUEUED':
          onProgress({ status: 'queued' });
          break;
        case 'PENDING':
          onProgress({ status: 'pending' });
          break;
        case 'CHALLENGE_REQUIRED':
          if (!task.qr) return 'unsupported';
          if (task.qr.expiresAt == null || task.qr.expiresAt > Date.now()) {
            onProgress({ status: 'scan', qr: task.qr });
          } else {
            onProgress({ status: 'pending' });
          }
          break;
        default:
          return 'unsupported';
      }
    }

    const remaining = expiresAt - Date.now();
    if (remaining <= 0) return 'expired';
    await waitForCheck(signal, Math.min(pollInterval, remaining));
    signal.throwIfAborted();
    if (Date.now() >= expiresAt) return 'expired';
    task = await check(taskId, signal);
    checked = task !== undefined;
  }
}

export function classifyCampusProfile(profile: ProfileDetails, userId: string) {
  if (profile.userId !== userId) return 'unconfirmed';
  if (
    profile.userStatus === 'NORMAL' &&
    profile.verificationMode === 'CAMPUS_IDENTITY_PROVIDER' &&
    (profile.campusProvider === 'FUDAN' || profile.campusProvider === 'FUDAN_UIS') &&
    (profile.identityType === 1 || profile.identityType === 2) &&
    profile.readonlyFields != null
  ) {
    return 'verified';
  }
  if (profile.userStatus === 'UNIDENTIFIED' && profile.verificationMode == null) return 'pending';
  if (profile.userStatus !== 'NORMAL' || profile.verificationMode !== 'CAMPUS_IDENTITY_PROVIDER') {
    return 'changed';
  }
  return 'unconfirmed';
}
