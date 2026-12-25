import { useCurrentUserProfile } from '@/features/auth';

export function useForumViewerId(): string {
  const profile = useCurrentUserProfile();
  return profile.username ?? 'local-user';
}
