import { useCurrentUser } from '@wisepen/auth';

import { useProfileStore } from './profile-store';

export interface CurrentUserProfile {
  username?: string;
  nickname?: string;
  displayName?: string;
  defaultDisplayName?: string;
  avatar?: string;
  bio?: string;
}

export function useCurrentUserProfile(): CurrentUserProfile {
  const user = useCurrentUser();
  const displayNameOverride = useProfileStore((state) => state.displayName?.trim());
  const avatar = useProfileStore((state) => state.avatar?.trim() || undefined);
  const bio = useProfileStore((state) => state.bio?.trim() || undefined);
  const accountNickname = user?.nickname?.trim() || undefined;
  const nickname = displayNameOverride || accountNickname;
  return {
    username: user?.username,
    nickname,
    displayName: nickname || user?.username,
    defaultDisplayName: accountNickname || user?.username,
    avatar,
    bio,
  };
}

export function useCurrentUserDisplayName(): string | undefined {
  return useCurrentUserProfile().displayName;
}
