import { ApiError } from '@wisepen/auth';

export function emailApiError(error: unknown) {
  if (!(error instanceof ApiError)) return 'unknown';
  if (error.kind === 'cancelled') return 'cancelled';
  if (error.kind === 'unauthorized') return 'unauthorized';
  switch (error.code) {
    case 3312:
      return 'invalid';
    case 3313:
      return 'stateChanged';
    case 3315:
      return 'campus';
    case 3321:
      return 'occupied';
    case 3331:
      return 'expired';
    case 3341:
      return 'sendFailed';
    case 3342:
      return 'updateFailed';
    case 1221:
    case 1231:
      return 'forbidden';
    case 1222:
    case 3311:
      return 'needsVerification';
  }
  if (
    error.kind === 'network' ||
    error.kind === 'timeout' ||
    error.kind === 'invalid-response' ||
    (error.kind === 'http' && (error.status ?? 500) >= 500)
  ) {
    return 'unknown';
  }
  return error.kind === 'forbidden' ? 'forbidden' : 'failed';
}
