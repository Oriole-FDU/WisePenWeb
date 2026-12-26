import { useVirtualizer } from '@tanstack/react-virtual';
import type { NotificationItem } from '@wisepen/bff/notifications';
import * as React from 'react';

import type { notificationCopy } from './notification-copy';
import { type NotificationLink, NotificationRow } from './notification-row';

interface NotificationsListProps {
  items: NotificationItem[];
  selectedId?: string;
  locale: keyof typeof notificationCopy;
  titleId: string;
  canAct: boolean;
  onToggle: (item: NotificationItem) => void;
  onOpenLink: (link: NotificationLink) => void;
  onReachEnd: () => void;
  children?: React.ReactNode;
}

export const NotificationsList: React.FC<NotificationsListProps> = ({
  items,
  selectedId,
  locale,
  titleId,
  canAct,
  onToggle,
  onOpenLink,
  onReachEnd,
  children,
}) => {
  'use no memo';

  const scrollRef = React.useRef<HTMLElement>(null);
  // oxlint-disable-next-line react/incompatible-library -- 虚拟列表在滚动和测量时读取可变的行位置。
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    getItemKey: (index) => items[index]?.id ?? index,
    estimateSize: () => 104,
    overscan: 8,
  });
  const handleScroll: React.UIEventHandler<HTMLElement> = ({ currentTarget }) => {
    if (currentTarget.scrollHeight - currentTarget.scrollTop - currentTarget.clientHeight <= 160)
      onReachEnd();
  };

  return (
    <section
      ref={scrollRef}
      aria-labelledby={titleId}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 键盘用户需要聚焦列表并滚动到当前视口外的通知。
      tabIndex={0}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none]"
      onScroll={handleScroll}
    >
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((row) => {
          const item = items[row.index];
          if (!item) return null;
          return (
            <article
              key={row.key}
              data-index={row.index}
              ref={virtualizer.measureElement}
              className="absolute inset-x-0 top-0 border-b"
              style={{ transform: `translateY(${row.start}px)` }}
            >
              <NotificationRow
                item={item}
                locale={locale}
                expanded={item.id === selectedId}
                canAct={canAct}
                onToggle={() => onToggle(item)}
                onOpenLink={onOpenLink}
              />
            </article>
          );
        })}
      </div>
      {children}
    </section>
  );
};
