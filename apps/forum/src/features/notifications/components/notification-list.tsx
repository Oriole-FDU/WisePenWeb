import { Button } from '@wisepen/base-components/components/button';
import { AtSign, Heart, Megaphone, MessageCircle } from 'lucide-react';
import type * as React from 'react';

import type { NotificationItem, NotificationKind } from '../types';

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

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onRead,
  emptyText,
}) => {
  if (notifications.length === 0) {
    return <p className="m-0 py-6 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {notifications.map((notification) => (
        <li key={notification.id}>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onRead(notification.id)}
            className="flex h-auto w-full items-start gap-4 rounded-none border-0 p-4 text-left font-normal whitespace-normal transition-colors hover:bg-neutral-50 active:bg-muted active:not-aria-[haspopup]:translate-y-0 motion-reduce:transition-none"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
              <NotificationIcon kind={notification.kind} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-2 wrap-anywhere">
              <span className="font-medium text-foreground">{notification.title}</span>
              <span className="leading-6 text-foreground">{notification.content}</span>
              <time className="text-xs text-muted-foreground">{notification.publishedAt}</time>
            </span>
            {notification.unread && (
              <span className="mt-2 size-2 shrink-0 rounded-full bg-signal">
                <span className="sr-only">未读</span>
              </span>
            )}
          </Button>
        </li>
      ))}
    </ul>
  );
};
