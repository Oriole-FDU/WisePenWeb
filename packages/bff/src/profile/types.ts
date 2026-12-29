import type { z } from 'zod';

interface ProfileRequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  params?: object;
  body?: object;
  signal?: AbortSignal;
}

export type ProfileRequest = <T>(
  endpoint: `/${string}`,
  schema: z.ZodType<T>,
  options?: ProfileRequestOptions
) => Promise<T>;

export interface ProfileDetails {
  userId: string;
  username: string;
  nickname: string | null;
  realName: string | null;
  avatar: string | null;
  campusNo: string | null;
  email: string | null;
  mobile: string | null;
  identityType: number | null;
  userStatus: string | null;
  verificationMode: string | null;
  campusProvider: string | null;
  readonlyFields: string[] | null;
  sex: string | null;
  university: string | null;
  college: string | null;
  major: string | null;
  className: string | null;
  enrollmentYear: number | null;
  degreeLevel: string | null;
  academicTitle: string | null;
}

export type ProfileGroup = 'account' | 'academic';
export type ProfileSex = 'MALE' | 'FEMALE' | 'UNKNOWN';
export type ProfileDegree = 'UNDERGRADUATE' | 'MASTER' | 'DOCTOR' | 'UNKNOWN';

export interface AccountPatch {
  nickname?: string;
  realName?: string;
}

export interface AcademicPatch {
  sex?: ProfileSex;
  university?: string;
  college?: string;
  major?: string;
  className?: string;
  enrollmentYear?: number;
  degreeLevel?: ProfileDegree;
  academicTitle?: string;
}

export interface ProfilePatch extends AccountPatch, AcademicPatch {}
