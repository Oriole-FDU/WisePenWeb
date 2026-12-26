import { createLegacyNotificationsApi, type RequestJson } from './legacy';

export interface NotificationItem {
  id: string;
  kind: 'SYSTEM' | 'NORMAL' | 'RESOURCE_INTERACTION';
  title: string;
  text: string;
  createdAt: number;
  isRead: boolean;
  jumpUrl: string | null;
}

export interface NotificationPage {
  items: NotificationItem[];
  nextPage: number | null;
}

export interface ListNotificationsInput {
  page: number;
  pageSize: number;
}

export interface MarkNotificationsReadInput {
  ids: readonly string[];
}

export interface NotificationsApi {
  listNotifications(input: ListNotificationsInput, signal?: AbortSignal): Promise<NotificationPage>;
  markNotificationsRead(input: MarkNotificationsReadInput): Promise<void>;
}

export function createNotificationsApi(requestJson: RequestJson): NotificationsApi {
  return createLegacyNotificationsApi(requestJson);
}
