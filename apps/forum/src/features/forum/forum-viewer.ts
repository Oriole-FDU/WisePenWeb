import { useCurrentUserProfile } from '@/features/account';

export function useForumViewerId(): string {
  const profile = useCurrentUserProfile();
  return profile.username ?? 'local-user';
}
