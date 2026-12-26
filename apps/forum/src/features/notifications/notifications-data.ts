export type NotificationKind = 'comment' | 'mention' | 'upvote' | 'system';

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  content: string;
  publishedAt: string;
  unread: boolean;
}

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notification-reply-component',
    kind: 'comment',
    title: '周予安回复了你的评论',
    content: '我也觉得把媒体内容拆成独立渲染器会更清晰。',
    publishedAt: '8 分钟前',
    unread: true,
  },
  {
    id: 'notification-mention',
    kind: 'mention',
    title: '陈屿在帖子中提到了你',
    content: '关于组件边界的问题可以看看 @Lonelycat 的拆分方式。',
    publishedAt: '22 分钟前',
    unread: true,
  },
  {
    id: 'notification-upvote',
    kind: 'upvote',
    title: '你的帖子获得了 10 个赞',
    content: '《大家会怎么划分论坛信息流的组件边界？》',
    publishedAt: '1 小时前',
    unread: true,
  },
  {
    id: 'notification-welcome',
    kind: 'system',
    title: '欢迎来到 WisePen 论坛',
    content: '完善个人资料并选择感兴趣的版块，开始你的第一次讨论。',
    publishedAt: '昨天',
    unread: false,
  },
  {
    id: 'notification-comment',
    kind: 'comment',
    title: '苏禾评论了你的帖子',
    content: '信息流里不展示发帖人也挺好的，注意力会更集中在讨论本身。',
    publishedAt: '2 天前',
    unread: false,
  },
];
