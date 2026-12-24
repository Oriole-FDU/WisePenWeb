import { Button } from '@wisepen/base-components/components/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import { AtSign, Heart, Megaphone, MessageCircle } from 'lucide-react';
import * as React from 'react';
import { FORUM_HOME_PATH, ForumBackButton, ForumColumn } from '@/features/forum';

import {
  initialNotifications,
  type NotificationItem,
  type NotificationKind,
} from './notifications-data';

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
              className="mt-2 size-2 shrink-0 rounded-full bg-primary"
            />
          )}
        </button>
      ))}
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = React.useState(initialNotifications);
  const unreadCount = notifications.filter((notification) => notification.unread).length;

  function markRead(id: string) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification,
      ),
    );
  }

  function markAllRead() {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false })),
    );
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
          <ForumBackButton to={FORUM_HOME_PATH} />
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
        </div>
        <Tabs defaultValue="all" className="mt-3 gap-0">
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
