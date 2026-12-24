import { useQuery } from '@tanstack/react-query';

import { useProfileStore } from '../profile/profile-store';
import { currentUserQuery } from './current-user-query';
import { useSessionStore } from './session-store';

export interface CurrentUserProfile {
  username?: string;
  nickname?: string;
  displayName?: string;
}

export function useCurrentUserProfile(): CurrentUserProfile {
  const userId = useSessionStore((state) =>
    state.access.status === 'authenticated' ? state.access.userId : undefined,
  );
  const { data } = useQuery({
    ...currentUserQuery,
    enabled: false,
    select: (user) => (user.userId === userId ? user.userInfo : undefined),
  });
  const displayNameOverride = useProfileStore((state) => state.displayName?.trim());
  const nickname = displayNameOverride || data?.nickname?.trim() || undefined;
  return {
    username: data?.username,
    nickname,
    displayName: nickname || data?.username,
  };
}

export function useCurrentUserDisplayName(): string | undefined {
  return useCurrentUserProfile().displayName;
}
