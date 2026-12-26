type NotificationLocale = 'en-US' | 'zh-CN';

export const notificationCopy = {
  'zh-CN': {
    title: '消息通知',
    refresh: '刷新',
    loading: '正在加载通知',
    emptyTitle: '暂无通知',
    emptyDescription: '新的站内信会显示在这里。',
    notFoundTitle: '通知不存在',
    notFoundDescription: '这条通知可能已被删除，或不在当前列表中。',
    loadFailed: '通知加载失败',
    loadMore: '加载更多通知',
    loadingMore: '正在加载更多通知...',
    showMessage: '查看详情',
    hideMessage: '收起详情',
    markAllAsRead: '全部标为已读',
    markReadFailed: '未能确认通知已读，请重试。',
    forbidden: '当前账号无权执行此操作。',
    jumpLink: '打开相关页面',
    read: '已读',
    unread: '未读',
    untitled: '未命名通知',
    kind: { SYSTEM: '系统通知', NORMAL: '普通通知', RESOURCE_INTERACTION: '资源互动' },
  },
  'en-US': {
    title: 'Notifications',
    refresh: 'Refresh',
    loading: 'Loading notifications',
    emptyTitle: 'No notifications',
    emptyDescription: 'New in-app messages will appear here.',
    notFoundTitle: 'Notification not found',
    notFoundDescription: 'This notification may have been removed or is not in the current list.',
    loadFailed: 'Failed to load notifications',
    loadMore: 'Load more notifications',
    loadingMore: 'Loading more notifications...',
    showMessage: 'Show message',
    hideMessage: 'Hide message',
    markAllAsRead: 'Mark all as read',
    markReadFailed: 'Could not confirm that the notifications were marked as read. Try again.',
    forbidden: 'Your account does not have permission to perform this action.',
    jumpLink: 'Open related page',
    read: 'Read',
    unread: 'Unread',
    untitled: 'Untitled notification',
    kind: { SYSTEM: 'System', NORMAL: 'Normal', RESOURCE_INTERACTION: 'Resource interaction' },
  },
};

function normalizeLanguage(value: string | null): NotificationLocale | undefined {
  const language = value?.toLowerCase().split('-')[0];
  if (language === 'en') return 'en-US';
  if (language === 'zh') return 'zh-CN';
}

export function readNotificationLocale(): NotificationLocale {
  if (typeof window === 'undefined') return 'zh-CN';
  try {
    const saved = normalizeLanguage(window.localStorage.getItem('wisepen:language'));
    if (saved) return saved;
  } catch {
    // 存储不可用时仍可读取浏览器语言。
  }
  for (const language of window.navigator.languages) {
    const supported = normalizeLanguage(language);
    if (supported) return supported;
  }
  return normalizeLanguage(window.navigator.language) ?? 'zh-CN';
}

export function readNotificationsTitle(): string {
  return notificationCopy[readNotificationLocale()].title;
}
