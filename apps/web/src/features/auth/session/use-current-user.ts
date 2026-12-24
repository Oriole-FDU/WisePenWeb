import { useQuery } from '@tanstack/react-query';

import { currentUserQuery } from './current-user-query';
import { useSessionStore } from './session-store';

export function useCurrentUserDisplayName(): string | undefined {
  const userId = useSessionStore((state) =>
    state.access.status === 'authenticated' ? state.access.userId : undefined,
  );
  const { data } = useQuery({
    ...currentUserQuery,
    enabled: false,
    select: (user) =>
      user.userId === userId ? user.userInfo.nickname?.trim() || user.userInfo.username : undefined,
  });
  return data;
}
