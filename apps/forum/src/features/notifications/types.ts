export type NotificationKind = 'comment' | 'mention' | 'upvote' | 'system';

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  content: string;
  publishedAt: string;
  unread: boolean;
}
