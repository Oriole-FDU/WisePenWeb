import type { NotificationItem } from '../types';
import notificationsJson from './notifications.json';

// JSON 已随构建固化，这里只在 mock 数据边界收窄到业务类型。
function mockData<T>(value: unknown): T {
  return value as T;
}

export const initialNotifications = mockData<NotificationItem[]>(notificationsJson);
