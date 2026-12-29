import { Button } from '@wisepen/base-components/components/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wisepen/base-components/components/tabs';
import type * as React from 'react';

import { FORUM_HOME_PATH, ForumColumn, ForumPageHeading } from '@/features/forum';

import { NotificationList } from '../components/notification-list';
import { useNotificationsStore } from '../state/notifications-store';

export const NotificationsPage: React.FC = () => {
  const notifications = useNotificationsStore((state) => state.notifications);
  const markRead = useNotificationsStore((state) => state.markRead);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);
  const unreadNotifications = notifications.filter((notification) => notification.unread);
  const unreadCount = unreadNotifications.length;

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4">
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
              notifications={unreadNotifications}
              onRead={markRead}
              emptyText="没有未读通知"
            />
          </TabsContent>
        </Tabs>
      </div>
    </ForumColumn>
  );
};
