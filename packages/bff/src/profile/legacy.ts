import { z } from 'zod';

import type { AcademicPatch, AccountPatch, ProfileDetails, ProfileRequest } from './types';

const nullableText = z
  .string()
  .nullish()
  .transform((value) => value ?? null);
const integer = z.int().min(-2_147_483_648).max(2_147_483_647);
const serverProfile = z.object({
  userId: z.string().regex(/^[1-9]\d*$/),
  userInfo: z.object({
    username: z.string().trim().min(1),
    nickname: nullableText,
    realName: nullableText,
    avatar: nullableText,
    campusNo: nullableText,
    email: nullableText,
    mobile: nullableText,
    identityType: z
      .int()
      .nullish()
      .transform((value) => value ?? null),
    userStatus: nullableText,
    verificationMode: nullableText,
    verificationProviderCode: nullableText,
  }),
  userProfile: z.object({
    sex: nullableText,
    university: nullableText,
    college: nullableText,
    major: nullableText,
    className: nullableText,
    enrollmentYear: integer.nullish().transform((value) => value ?? null),
    degreeLevel: nullableText,
    academicTitle: nullableText,
  }),
  readonlyFields: z
    .unknown()
    .optional()
    .transform(
      (value) =>
        z
          .array(
            z
              .string()
              .min(1)
              .regex(/^[a-zA-Z][a-zA-Z0-9]*$/)
          )
          .safeParse(value).data ?? null
    ),
});

const accountUpdate = z.strictObject({
  nickname: z.string().trim().min(1).optional(),
  realName: z.string().trim().min(1).optional(),
});
const academicUpdate = z.strictObject({
  sex: z.enum(['MALE', 'FEMALE', 'UNKNOWN']).optional(),
  university: z.string().trim().min(1).optional(),
  college: z.string().trim().min(1).optional(),
  major: z.string().trim().min(1).optional(),
  className: z.string().trim().min(1).optional(),
  enrollmentYear: integer.positive().optional(),
  degreeLevel: z.enum(['UNDERGRADUATE', 'MASTER', 'DOCTOR', 'UNKNOWN']).optional(),
  academicTitle: z.string().trim().min(1).optional(),
});

export function createLegacyProfileApi(request: ProfileRequest) {
  return {
    async getProfile(signal?: AbortSignal): Promise<ProfileDetails> {
      const { userId, userInfo, userProfile, readonlyFields } = await request(
        '/user/getUserInfo',
        serverProfile,
        { signal }
      );
      const { verificationProviderCode, ...account } = userInfo;
      return {
        userId,
        ...account,
        ...userProfile,
        readonlyFields,
        campusProvider: verificationProviderCode,
      };
    },

    async updateAccount(patch: AccountPatch, signal?: AbortSignal): Promise<void> {
      const body = accountUpdate.safeParse(patch).data;
      if (!body || !Object.values(body).some((value) => value !== undefined))
        throw new TypeError('invalid-input');
      await request('/user/changeUserInfo', z.null(), { method: 'PUT', body, signal });
    },

    async updateAcademicProfile(patch: AcademicPatch, signal?: AbortSignal): Promise<void> {
      const body = academicUpdate.safeParse(patch).data;
      if (!body || !Object.values(body).some((value) => value !== undefined))
        throw new TypeError('invalid-input');
      await request('/user/changeUserProfile', z.null(), { method: 'PUT', body, signal });
    },
  };
}
