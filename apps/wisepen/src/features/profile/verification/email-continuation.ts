const storageKey = 'wisepen:email-verification-return';
const lifetime = 30 * 60 * 1000;

export type ValidateEmailTarget = (target: string) => string | undefined;

interface EmailContinuation {
  userId: string;
  target: string;
  expiresAt: number;
}

function getSafeTarget(target: string, validateTarget: ValidateEmailTarget) {
  const safe = validateTarget(target);
  if (!safe) return;
  try {
    if (/[?&#]token(?:[=&#]|$)/i.test(decodeURIComponent(safe))) return;
    return safe;
  } catch {
    return;
  }
}

export function saveEmailContinuation(
  userId: string,
  returnTo: string,
  validateTarget: ValidateEmailTarget
) {
  const target = getSafeTarget(returnTo, validateTarget);
  try {
    if (!target) {
      sessionStorage.removeItem(storageKey);
      return;
    }
    const continuation: EmailContinuation = { userId, target, expiresAt: Date.now() + lifetime };
    sessionStorage.setItem(storageKey, JSON.stringify(continuation));
  } catch {
    // 无法保存继续位置时，确认页会返回个人中心。
  }
}

export function readEmailContinuation(): string | undefined {
  try {
    return sessionStorage.getItem(storageKey) ?? undefined;
  } catch {
    return;
  }
}

export function removeEmailContinuation(saved: string | undefined) {
  if (!saved) return;
  try {
    if (sessionStorage.getItem(storageKey) === saved) sessionStorage.removeItem(storageKey);
  } catch {
    // 无存储权限时仍可返回个人中心。
  }
}

export function emailReturnTarget(
  search: string,
  saved: string | undefined,
  userId: string | undefined,
  validateTarget: ValidateEmailTarget,
  fallbackPath: string
) {
  const redirects = new URLSearchParams(search).getAll('redirect');
  if (redirects.length === 1) {
    const target = getSafeTarget(redirects[0], validateTarget);
    if (target) return target;
  }
  if (!saved || !userId) return fallbackPath;
  try {
    const record: unknown = JSON.parse(saved);
    if (
      record &&
      typeof record === 'object' &&
      'userId' in record &&
      record.userId === userId &&
      'target' in record &&
      typeof record.target === 'string' &&
      'expiresAt' in record &&
      typeof record.expiresAt === 'number' &&
      record.expiresAt > Date.now()
    ) {
      return getSafeTarget(record.target, validateTarget) ?? fallbackPath;
    }
  } catch {
    return fallbackPath;
  }
  return fallbackPath;
}
