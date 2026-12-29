import { useQuery } from '@tanstack/react-query';

import { currentUserQuery } from './current-user-query';
import { useSessionStore } from './session-store';

export function useCurrentUser() {
  const userId = useSessionStore((state) =>
    state.access.status === 'authenticated' ? state.access.userId : undefined
  );
  const confirmedNickname = useSessionStore((state) => state.confirmedNickname);
  const { data } = useQuery({
    ...currentUserQuery,
    enabled: false,
    select: (user) => (user.userId === userId ? user.userInfo : undefined),
  });
  return data && confirmedNickname ? { ...data, nickname: confirmedNickname.value } : data;
}
