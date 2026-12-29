import { ApiError, beginBusinessRequest, isSessionScopeCurrent } from '@wisepen/auth';
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '@wisepen/base-components/components/alert';
import { Button } from '@wisepen/base-components/components/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@wisepen/base-components/components/empty';
import { Spinner } from '@wisepen/base-components/components/spinner';
import type { NotificationItem } from '@wisepen/bff/notifications';
import { CheckCheck } from 'lucide-react';
import * as React from 'react';

import { useLanguage } from '@/lib/appearance-preferences';

import { notificationCopy } from './notification-copy';
import type { NotificationLink } from './notification-row';
import { NotificationsList } from './notifications-list';
import { useNotifications } from './notifications-query';

interface NotificationsPageProps {
  scope: number;
  selectedId?: string;
  onSelect: (id?: string) => void;
  onNavigate: (url: string) => void;
}

interface NotificationsEmptyProps {
  title: string;
  description: string;
}

const NotificationsEmpty: React.FC<NotificationsEmptyProps> = ({ title, description }) => (
  <Empty className="border bg-card">
    <EmptyHeader>
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyDescription>{description}</EmptyDescription>
    </EmptyHeader>
  </Empty>
);

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  scope,
  selectedId,
  onSelect,
  onNavigate,
}) => {
  const titleId = React.useId();
  const locale = useLanguage();
  const [readFailure, setReadFailure] = React.useState<'failed' | 'forbidden'>();
  const copy = notificationCopy[locale];
  const { canAct, query, items, loadMore, refresh, markRead, markAllRead } =
    useNotifications(scope);
  const hasUnread = items.some((item) => !item.isRead);
  const loadForbidden = query.error instanceof ApiError && query.error.kind === 'forbidden';
  const missing =
    selectedId !== undefined &&
    !query.hasNextPage &&
    !query.isError &&
    !items.some((item) => item.id === selectedId);

  function reportReadFailure(result: Promise<void> | undefined) {
    if (!result) return;
    setReadFailure(undefined);
    void result.catch((error: unknown) => {
      if (!isSessionScopeCurrent(scope)) return;
      const kind = error instanceof ApiError ? error.kind : undefined;
      if (kind !== 'cancelled') setReadFailure(kind === 'forbidden' ? kind : 'failed');
    });
  }

  function handleToggle(item: NotificationItem) {
    if (!beginBusinessRequest(scope)) return;
    if (item.id === selectedId) {
      onSelect();
      return;
    }
    onSelect(item.id);
    if (!item.isRead) reportReadFailure(markRead([item.id]));
  }

  function handleOpenLink(link: NotificationLink) {
    if (!beginBusinessRequest(scope)) return;
    if (link.external) window.open(link.url, '_blank', 'noopener,noreferrer');
    else onNavigate(link.url);
  }

  const loadMoreButton = query.hasNextPage && (
    <div className="p-3">
      {query.isFetchNextPageError && (
        <Alert variant="destructive" className="mb-2">
          <AlertTitle>{copy.loadFailed}</AlertTitle>
          {loadForbidden && <AlertDescription>{copy.forbidden}</AlertDescription>}
        </Alert>
      )}
      <Button
        type="button"
        variant="ghost"
        className="w-full"
        disabled={!canAct || query.isFetching}
        onClick={() => loadMore(true)}
      >
        {query.isFetchingNextPage
          ? copy.loadingMore
          : query.isFetchNextPageError
            ? copy.refresh
            : copy.loadMore}
      </Button>
    </div>
  );

  return (
    <main
      lang={locale}
      aria-labelledby={titleId}
      className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 id={titleId} className="text-2xl font-semibold tracking-tight">
          {copy.title}
        </h1>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={!canAct || !hasUnread}
          onClick={() => reportReadFailure(markAllRead())}
        >
          <CheckCheck aria-hidden="true" /> {copy.markAllAsRead}
        </Button>
      </header>
      {readFailure && (
        <Alert variant="destructive">
          <AlertTitle>{copy.markReadFailed}</AlertTitle>
          {readFailure === 'forbidden' && <AlertDescription>{copy.forbidden}</AlertDescription>}
        </Alert>
      )}
      {query.isPending ? (
        <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner aria-hidden="true" /> {copy.loading}
        </div>
      ) : !query.data ? (
        <Alert variant="destructive">
          <AlertTitle>{copy.loadFailed}</AlertTitle>
          {loadForbidden && <AlertDescription>{copy.forbidden}</AlertDescription>}
          <AlertAction>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!canAct || query.isFetching}
              onClick={refresh}
            >
              {copy.refresh}
            </Button>
          </AlertAction>
        </Alert>
      ) : items.length === 0 ? (
        <>
          <NotificationsEmpty title={copy.emptyTitle} description={copy.emptyDescription} />
          {loadMoreButton}
        </>
      ) : missing ? (
        <NotificationsEmpty title={copy.notFoundTitle} description={copy.notFoundDescription} />
      ) : (
        <NotificationsList
          items={items}
          selectedId={selectedId}
          locale={locale}
          titleId={titleId}
          canAct={canAct}
          onToggle={handleToggle}
          onOpenLink={handleOpenLink}
          onReachEnd={() => loadMore()}
        >
          {loadMoreButton}
        </NotificationsList>
      )}
    </main>
  );
};
