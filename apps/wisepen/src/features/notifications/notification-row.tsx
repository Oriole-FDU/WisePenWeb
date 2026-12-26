import { Button } from '@wisepen/base-components/components/button';
import type { NotificationItem } from '@wisepen/bff/notifications';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import * as React from 'react';

import { notificationCopy } from './notification-copy';
import { formatNotificationTime } from './notification-time';

interface NotificationRowProps {
  item: NotificationItem;
  locale: keyof typeof notificationCopy;
  expanded: boolean;
  canAct: boolean;
  onToggle: () => void;
  onOpenLink: (link: NotificationLink) => void;
}

export interface NotificationLink {
  url: string;
  external: boolean;
}

function notificationLink(value: string | null): NotificationLink | undefined {
  if (!value || /[\\\p{Cc}]/u.test(value)) return;
  if (/^https?:\/\//i.test(value)) {
    try {
      return { url: new URL(value).href, external: true };
    } catch {
      return;
    }
  }
  if (/^(?:\/\/|[a-z][a-z\d+.-]*:)/i.test(value)) return;
  return { url: value, external: false };
}

export const NotificationRow: React.FC<NotificationRowProps> = ({
  item,
  locale,
  expanded,
  canAct,
  onToggle,
  onOpenLink,
}) => {
  const bodyId = React.useId();
  const copy = notificationCopy[locale];
  const time = formatNotificationTime(item.createdAt, locale);
  const isoTime = new Date(item.createdAt).toISOString();
  const preview = item.text.replace(/\s*\n\s*/g, ' ');
  const link = expanded ? notificationLink(item.jumpUrl) : undefined;
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 px-1 py-3">
        <Button
          type="button"
          variant="ghost"
          className="h-auto min-w-0 flex-col items-start gap-1 whitespace-normal p-2 text-left"
          aria-expanded={expanded}
          aria-controls={expanded ? bodyId : undefined}
          disabled={!canAct}
          onClick={onToggle}
        >
          <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span
              className={
                item.isRead
                  ? 'size-1.5 rounded-full bg-muted-foreground/40'
                  : 'size-1.5 rounded-full bg-primary'
              }
              aria-hidden="true"
            />
            <span>{copy.kind[item.kind]}</span>
            <span>{item.isRead ? copy.read : copy.unread}</span>
          </span>
          <strong className="w-full text-[15px] font-semibold [overflow-wrap:anywhere]">
            {item.title || copy.untitled}
          </strong>
          {!expanded && preview && (
            <span className="w-full truncate text-sm font-normal text-muted-foreground">
              {preview}
            </span>
          )}
        </Button>
        <div className="grid justify-items-end gap-1 py-2">
          <time
            dateTime={isoTime}
            title={time.absolute}
            className="max-w-24 text-right text-xs text-muted-foreground sm:max-w-none"
          >
            {time.relative}
          </time>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-expanded={expanded}
            aria-controls={expanded ? bodyId : undefined}
            aria-label={expanded ? copy.hideMessage : copy.showMessage}
            disabled={!canAct}
            onClick={onToggle}
          >
            {expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </Button>
        </div>
      </div>
      {expanded && (
        <div
          id={bodyId}
          className="mx-3 mb-3 grid gap-2 rounded-lg border bg-card p-4 text-card-foreground"
        >
          <time dateTime={isoTime} title={time.absolute} className="text-xs text-muted-foreground">
            {time.absolute.slice(0, -3)}
          </time>
          <p className="whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">
            {item.text}
          </p>
          {link && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="w-fit"
              disabled={!canAct}
              onClick={() => onOpenLink(link)}
            >
              <ExternalLink aria-hidden="true" /> {copy.jumpLink}
            </Button>
          )}
        </div>
      )}
    </>
  );
};
