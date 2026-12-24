import type { ForumComment } from './forum-comment';

export const forumCommentsByPost: Record<string, ForumComment[]> = {
  'feed-component-boundaries': [
    {
      id: 'comment-component-split',
      author: {
        username: '周予安',
        avatarClassName: 'bg-violet-100 text-violet-700',
      },
      publishedAt: '8 分钟前',
      content: '我会把帖子头部、正文和操作栏拆开，媒体内容做成独立渲染器，这样不同帖子类型只需要组合内容部分。',
      likes: 12,
      replies: [
        {
          id: 'comment-action-callbacks',
          author: {
            username: '陈屿',
            avatarClassName: 'bg-amber-100 text-amber-700',
          },
          publishedAt: '6 分钟前',
          content: '赞同。底部操作最好只接收帖子和回调，不要直接依赖路由或请求，复用起来会轻松很多。',
          likes: 7,
          replies: [
            {
              id: 'comment-callback-boundary',
              author: {
                username: '林知远',
                avatarClassName: 'bg-sky-100 text-sky-700',
              },
              publishedAt: '4 分钟前',
              content: '把路由逻辑留在页面层，组件只负责展示和回调，后面写测试也会简单很多。',
              likes: 2,
            },
          ],
        },
      ],
    },
    {
      id: 'comment-focus-discussion',
      author: {
        username: '苏禾',
        avatarClassName: 'bg-emerald-100 text-emerald-700',
      },
      publishedAt: '3 分钟前',
      content: '信息流里不展示发帖人也挺好的，注意力会更集中在讨论本身。',
      likes: 4,
    },
  ],
  'interface-color-study': [
    {
      id: 'comment-contrast',
      author: {
        username: '林知远',
        avatarClassName: 'bg-sky-100 text-sky-700',
      },
      publishedAt: '32 分钟前',
      content: '灰阶层次已经很清楚了，建议正文再拉开一点对比度。',
      likes: 6,
      replies: [
        {
          id: 'comment-contrast-reply',
          author: {
            username: '周予安',
            avatarClassName: 'bg-violet-100 text-violet-700',
          },
          publishedAt: '24 分钟前',
          content: '收到，我把正文色再往前提一档。',
          likes: 2,
        },
      ],
    },
    {
      id: 'comment-border',
      author: {
        username: '苏禾',
        avatarClassName: 'bg-emerald-100 text-emerald-700',
      },
      publishedAt: '18 分钟前',
      content: '图片占位的边框如果更淡一点，整体会更轻盈。',
      likes: 3,
    },
  ],
  'editor-immersive-demo': [
    {
      id: 'comment-visual',
      author: {
        username: '周予安',
        avatarClassName: 'bg-violet-100 text-violet-700',
      },
      publishedAt: '45 分钟前',
      content: '播放按钮和整体深色气质很搭。',
      likes: 5,
      replies: [
        {
          id: 'comment-focus-mode',
          author: {
            username: '林知远',
            avatarClassName: 'bg-sky-100 text-sky-700',
          },
          publishedAt: '30 分钟前',
          content: '如果进入专注模式后能隐藏侧边栏，会更沉浸。',
          likes: 4,
        },
      ],
    },
  ],
  'library-evening-light': [
    {
      id: 'comment-light',
      author: {
        username: '陈屿',
        avatarClassName: 'bg-amber-100 text-amber-700',
      },
      publishedAt: '1 小时前',
      content: '这个光线太舒服了，傍晚去刚好。',
      likes: 3,
      replies: [
        {
          id: 'comment-seat',
          author: {
            username: '周予安',
            avatarClassName: 'bg-violet-100 text-violet-700',
          },
          publishedAt: '45 分钟前',
          content: '靠窗位置确实很抢手。',
          likes: 2,
        },
      ],
    },
  ],
};
