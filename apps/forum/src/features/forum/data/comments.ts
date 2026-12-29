import type { ForumComment } from '../types/forum-comment';

export const forumCommentsByPost: Partial<Record<string, ForumComment[]>> = {
  'feed-component-boundaries': [
    {
      id: 'comment-component-split',
      author: {
        uid: 'zhouyuan',
        username: '周予安',
        avatarClassName: 'bg-neutral-100 text-neutral-700',
      },
      publishedAt: '8 分钟前',
      content:
        '我会把帖子头部、正文和操作栏拆开，媒体内容做成独立渲染器，这样不同帖子类型只需要组合内容部分。',
      replies: [
        {
          id: 'comment-action-callbacks',
          author: {
            uid: 'chenyu',
            username: '陈屿',
            avatarClassName: 'bg-neutral-200 text-neutral-700',
          },
          publishedAt: '6 分钟前',
          content:
            '赞同。底部操作最好只接收帖子和回调，不要直接依赖路由或请求，复用起来会轻松很多。',
          replies: [
            {
              id: 'comment-callback-boundary',
              author: {
                uid: 'linzhiyuan',
                username: '林知远',
                avatarClassName: 'bg-neutral-100 text-neutral-600',
              },
              publishedAt: '4 分钟前',
              content: '把路由逻辑留在页面层，组件只负责展示和回调，后面写测试也会简单很多。',
            },
          ],
        },
      ],
    },
    {
      id: 'comment-focus-discussion',
      author: {
        uid: 'suhe',
        username: '苏禾',
        avatarClassName: 'bg-neutral-200 text-neutral-600',
      },
      publishedAt: '3 分钟前',
      content: '信息流里不展示发帖人也挺好的，注意力会更集中在讨论本身。',
    },
  ],
  'interface-color-study': [
    {
      id: 'comment-contrast',
      author: {
        uid: 'linzhiyuan',
        username: '林知远',
        avatarClassName: 'bg-neutral-100 text-neutral-600',
      },
      publishedAt: '32 分钟前',
      content: '灰阶层次已经很清楚了，建议正文再拉开一点对比度。',
      replies: [
        {
          id: 'comment-contrast-reply',
          author: {
            uid: 'zhouyuan',
            username: '周予安',
            avatarClassName: 'bg-neutral-100 text-neutral-700',
          },
          publishedAt: '24 分钟前',
          content: '收到，我把正文色再往前提一档。',
        },
      ],
    },
    {
      id: 'comment-border',
      author: {
        uid: 'suhe',
        username: '苏禾',
        avatarClassName: 'bg-neutral-200 text-neutral-600',
      },
      publishedAt: '18 分钟前',
      content: '图片占位的边框如果更淡一点，整体会更轻盈。',
    },
  ],
  'editor-immersive-demo': [
    {
      id: 'comment-visual',
      author: {
        uid: 'zhouyuan',
        username: '周予安',
        avatarClassName: 'bg-neutral-100 text-neutral-700',
      },
      publishedAt: '45 分钟前',
      content: '播放按钮和整体深色气质很搭。',
      replies: [
        {
          id: 'comment-focus-mode',
          author: {
            uid: 'linzhiyuan',
            username: '林知远',
            avatarClassName: 'bg-neutral-100 text-neutral-600',
          },
          publishedAt: '30 分钟前',
          content: '如果进入专注模式后能隐藏侧边栏，会更沉浸。',
        },
      ],
    },
  ],
  'library-evening-light': [
    {
      id: 'comment-light',
      author: {
        uid: 'chenyu',
        username: '陈屿',
        avatarClassName: 'bg-neutral-200 text-neutral-700',
      },
      publishedAt: '1 小时前',
      content: '这个光线太舒服了，傍晚去刚好。',
      replies: [
        {
          id: 'comment-seat',
          author: {
            uid: 'zhouyuan',
            username: '周予安',
            avatarClassName: 'bg-neutral-100 text-neutral-700',
          },
          publishedAt: '45 分钟前',
          content: '靠窗位置确实很抢手。',
        },
      ],
    },
  ],
} satisfies Record<string, ForumComment[]>;
