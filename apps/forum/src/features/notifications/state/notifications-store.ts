import { create } from 'zustand';

import { initialNotifications } from '../data/notifications';
import type { NotificationItem } from '../types';

interface NotificationsState {
  notifications: NotificationItem[];
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: initialNotifications,
  markRead(id) {
    set((state) => ({
      notifications: state.notifications.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      ),
    }));
  },
  markAllRead() {
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, unread: false })),
    }));
  },
}));

export function useUnreadNotificationCount(): number {
  return useNotificationsStore((state) => state.notifications.filter((item) => item.unread).length);
}
