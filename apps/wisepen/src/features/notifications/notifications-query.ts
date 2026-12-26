import {
  type InfiniteData,
  infiniteQueryOptions,
  mutationOptions,
  replaceEqualDeep,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  ApiError,
  beginBusinessRequest,
  isSessionScopeCurrent,
  protectedQueryKey,
  recheckBusinessSession,
  requestJson,
  useSessionCanAct,
} from '@wisepen/auth';
import {
  createNotificationsApi,
  type NotificationItem,
  type NotificationPage,
} from '@wisepen/bff/notifications';
import * as React from 'react';

const notificationsApi = createNotificationsApi(requestJson);
const pageSize = 100;
const notificationsKey = (scope: number) => [...protectedQueryKey(scope), 'notifications'] as const;
const markReadKey = (scope: number) => [...notificationsKey(scope), 'read'] as const;

type NotificationPages = InfiniteData<NotificationPage, number>;

interface MarkReadVariables {
  scope: number;
  ids: readonly string[];
}

async function inSession<T>(scope: number, run: () => Promise<T>): Promise<T> {
  const request = beginBusinessRequest(scope);
  if (!request) throw new ApiError('cancelled');

  try {
    const result = await run();
    if (!isSessionScopeCurrent(scope)) throw new ApiError('cancelled');
    return result;
  } catch (error) {
    if (!isSessionScopeCurrent(scope)) throw new ApiError('cancelled');
    if (error instanceof ApiError && error.kind === 'unauthorized') recheckBusinessSession(request);
    throw error;
  }
}

function applyReadIds(data: NotificationPages, ids: ReadonlySet<string>): NotificationPages {
  return {
    ...data,
    pages: data.pages.map((page) => {
      if (!page.items.some((item) => !item.isRead && ids.has(item.id))) return page;
      return {
        ...page,
        items: page.items.map((item) =>
          !item.isRead && ids.has(item.id) ? { ...item, isRead: true } : item
        ),
      };
    }),
  };
}

function mergeReadState(oldData: unknown, newData: unknown): NotificationPages {
  const previous = oldData as NotificationPages | undefined;
  const incoming = newData as NotificationPages;
  const readIds = new Set<string>();
  for (const page of [...(previous?.pages ?? []), ...incoming.pages]) {
    for (const item of page.items) {
      if (item.isRead) readIds.add(item.id);
    }
  }
  return replaceEqualDeep(previous, applyReadIds(incoming, readIds));
}

const notificationsOptions = (scope: number) =>
  infiniteQueryOptions<
    NotificationPage,
    Error,
    NotificationPages,
    ReturnType<typeof notificationsKey>,
    number
  >({
    queryKey: notificationsKey(scope),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      inSession(scope, () =>
        notificationsApi.listNotifications({ page: pageParam, pageSize }, signal)
      ),
    getNextPageParam: (page) => page.nextPage,
    structuralSharing: mergeReadState,
    staleTime: Infinity,
    networkMode: 'always',
    retry: false,
    retryOnMount: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

const markReadOptions = (scope: number) =>
  mutationOptions({
    mutationKey: markReadKey(scope),
    networkMode: 'always',
    retry: false,
    mutationFn: ({ scope, ids }: MarkReadVariables) =>
      inSession(scope, () => notificationsApi.markNotificationsRead({ ids })),
    onSuccess: (_result, { scope, ids }, _context, { client }) => {
      if (!isSessionScopeCurrent(scope)) return;
      const queryKey = notificationsKey(scope);
      const query = client
        .getQueryCache()
        .find<NotificationPage, Error, NotificationPages>({ queryKey, exact: true });
      if (!query?.state.data) return;
      const data = applyReadIds(query.state.data, new Set(ids));
      if (query.state.status === 'error' && query.state.fetchStatus === 'idle') {
        // 分页失败仍需手动重试，已读成功只更新数据。
        query.setState({ data });
      } else {
        client.setQueryData(queryKey, data);
      }
    },
  });

function flattenNotifications(
  data: Pick<NotificationPages, 'pages'> | undefined
): NotificationItem[] {
  const items = new Map<string, NotificationItem>();
  for (const page of data?.pages ?? []) {
    for (const item of page.items) {
      if (!items.has(item.id)) items.set(item.id, item);
    }
  }
  return [...items.values()];
}

export function useNotifications(scope: number) {
  const canAct = useSessionCanAct();
  const queryClient = useQueryClient();
  const options = notificationsOptions(scope);
  const query = useInfiniteQuery({
    ...options,
    enabled: (entry) => canAct && entry.state.status !== 'error',
  });
  const { mutateAsync } = useMutation(markReadOptions(scope));
  const items = React.useMemo(() => flattenNotifications(query.data), [query.data]);

  function loadMore(manual = false) {
    if (!beginBusinessRequest(scope)) return;
    const current = queryClient.getQueryState(options.queryKey);
    if (current?.fetchStatus !== 'idle' || (!manual && current.status === 'error')) return;
    if (current.data?.pages.at(-1)?.nextPage != null)
      void query.fetchNextPage({ cancelRefetch: false });
  }

  function refresh() {
    if (
      beginBusinessRequest(scope) &&
      queryClient.getQueryState(options.queryKey)?.fetchStatus === 'idle'
    ) {
      void query.refetch({ cancelRefetch: false });
    }
  }

  function markRead(ids: readonly string[]) {
    if (!ids.length || !beginBusinessRequest(scope)) return;
    const snapshot = new Set(ids);
    const pending = queryClient.getMutationCache().findAll({
      mutationKey: markReadKey(scope),
      exact: true,
      status: 'pending',
    });
    const alreadyPending = pending.some(({ state }) => {
      const submitted = (state.variables as MarkReadVariables | undefined)?.ids;
      return submitted?.length === snapshot.size && submitted.every((id) => snapshot.has(id));
    });
    if (!alreadyPending) return mutateAsync({ scope, ids: [...snapshot] });
  }

  function markAllRead() {
    const loaded = queryClient.getQueryData(options.queryKey);
    return markRead(
      flattenNotifications(loaded)
        .filter((item) => !item.isRead)
        .map((item) => item.id)
    );
  }

  return { canAct, items, query, loadMore, refresh, markRead, markAllRead };
}
