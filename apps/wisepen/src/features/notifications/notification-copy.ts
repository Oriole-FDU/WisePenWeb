import { useLanguage } from '@/lib/appearance-preferences';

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

export function useNotificationsTitle() {
  return notificationCopy[useLanguage()].title;
}
