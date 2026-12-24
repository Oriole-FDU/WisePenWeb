import { useQuery } from '@tanstack/react-query';

import { useProfileStore } from '../profile/profile-store';
import { currentUserQuery } from './current-user-query';
import { useSessionStore } from './session-store';

export interface CurrentUserProfile {
  username?: string;
  nickname?: string;
  displayName?: string;
  defaultDisplayName?: string;
  avatar?: string;
  bio?: string;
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
  const avatar = useProfileStore((state) => state.avatar?.trim() || undefined);
  const bio = useProfileStore((state) => state.bio?.trim() || undefined);
  const accountNickname = data?.nickname?.trim() || undefined;
  const nickname = displayNameOverride || accountNickname;
  return {
    username: data?.username,
    nickname,
    displayName: nickname || data?.username,
    defaultDisplayName: accountNickname || data?.username,
    avatar,
    bio,
  };
}

export function useCurrentUserDisplayName(): string | undefined {
  return useCurrentUserProfile().displayName;
}
