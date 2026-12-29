import { type CampusVerificationApi, createLegacyCampusVerificationApi } from './campus';
import { createEmailVerificationApi } from './email-verification';
import { createLegacyProfileApi } from './legacy';
import type { AcademicPatch, AccountPatch, ProfileDetails, ProfileRequest } from './types';

export type { CampusQrChallenge, CampusTask } from './campus';
export { normalizeVerificationEmail } from './email-verification';
export type {
  ProfileDegree,
  ProfileDetails,
  ProfileGroup,
  ProfilePatch,
  ProfileSex,
} from './types';

export interface ProfileApi extends CampusVerificationApi {
  getProfile(signal?: AbortSignal): Promise<ProfileDetails>;
  updateAccount(patch: AccountPatch, signal?: AbortSignal): Promise<void>;
  updateAcademicProfile(patch: AcademicPatch, signal?: AbortSignal): Promise<void>;
  initiateEmailVerify(email: string, signal?: AbortSignal): Promise<void>;
  confirmEmailVerification(token: string, signal?: AbortSignal): Promise<void>;
}

export function createProfileApi(request: ProfileRequest): ProfileApi {
  return {
    ...createLegacyProfileApi(request),
    ...createEmailVerificationApi(request),
    ...createLegacyCampusVerificationApi(request),
  };
}
