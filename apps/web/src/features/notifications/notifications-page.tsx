import { Button } from '@wisepen/base-components/components/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import { AtSign, Heart, Megaphone, MessageCircle } from 'lucide-react';
import type * as React from 'react';
import { FORUM_HOME_PATH, ForumColumn, ForumPageHeading } from '@/features/forum';

import type { NotificationItem, NotificationKind } from './notifications-data';
import { useNotificationsStore } from './notifications-store';

interface NotificationIconProps {
  kind: NotificationKind;
}

const NotificationIcon: React.FC<NotificationIconProps> = ({ kind }) => {
  if (kind === 'comment') return <MessageCircle aria-hidden="true" className="size-4" />;
  if (kind === 'mention') return <AtSign aria-hidden="true" className="size-4" />;
  if (kind === 'upvote') return <Heart aria-hidden="true" className="size-4" />;
  return <Megaphone aria-hidden="true" className="size-4" />;
};

interface NotificationListProps {
  notifications: NotificationItem[];
  onRead: (id: string) => void;
  emptyText: string;
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onRead,
  emptyText,
}) => {
  if (notifications.length === 0) {
    return <p className="m-0 py-14 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="divide-y divide-border">
      {notifications.map((notification) => (
        <button
          key={notification.id}
          type="button"
          onClick={() => onRead(notification.id)}
          className="flex w-full items-start gap-3 px-3 py-4 text-left outline-none focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
            <NotificationIcon kind={notification.kind} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-foreground">
              {notification.title}
            </span>
            <span className="mt-1 block text-sm leading-6 text-muted-foreground">
              {notification.content}
            </span>
            <time className="mt-1.5 block text-xs text-muted-foreground">
              {notification.publishedAt}
            </time>
          </span>
          {notification.unread && (
            <span
              aria-hidden="true"
              className="mt-2 size-2 shrink-0 rounded-full bg-signal"
            />
          )}
        </button>
      ))}
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const notifications = useNotificationsStore((state) => state.notifications);
  const markRead = useNotificationsStore((state) => state.markRead);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);
  const unreadCount = notifications.filter((notification) => notification.unread).length;

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4 pb-10">
        <ForumPageHeading
          id="notifications-page-title"
          title="通知"
          backFallback={FORUM_HOME_PATH}
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={unreadCount === 0}
              onClick={markAllRead}
              className="bg-white"
            >
              全部标为已读
            </Button>
          }
        />
        <Tabs defaultValue="all" className="gap-0">
          <TabsList variant="line">
            <TabsTrigger value="all">全部</TabsTrigger>
            <TabsTrigger value="unread">未读{unreadCount > 0 ? ` ${unreadCount}` : ''}</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-2">
            <NotificationList
              notifications={notifications}
              onRead={markRead}
              emptyText="暂时没有通知"
            />
          </TabsContent>
          <TabsContent value="unread" className="mt-2">
            <NotificationList
              notifications={notifications.filter((notification) => notification.unread)}
              onRead={markRead}
              emptyText="没有未读通知"
            />
          </TabsContent>
        </Tabs>
      </div>
    </ForumColumn>
  );
};
