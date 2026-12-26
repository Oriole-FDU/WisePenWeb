import { queryOptions } from '@tanstack/react-query';

import { getCurrentUser } from '../apis/session-api';

export const currentUserQuery = queryOptions({
  queryKey: ['auth', 'current-user'],
  queryFn: ({ signal }) => getCurrentUser(signal),
  retry: false,
  staleTime: 0,
  networkMode: 'always',
});

export const currentUserFilter = { queryKey: currentUserQuery.queryKey, exact: true };
