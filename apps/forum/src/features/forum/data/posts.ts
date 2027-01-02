import type { ForumPost } from '../types/forum-post';

export const forumFeedPosts = [
  {
    id: 'feed-component-boundaries',
    authorUid: 'zhaojingyan',
    communityId: 'frontend',
    publishedAt: '12 分钟前',
    title: '大家会怎么划分社区信息流的组件边界？',
    contentMarkdown: [
      '最近在重构社区的帖子卡片，发现作者信息、媒体内容和底部操作如果都揉在一起，复用起来会很吃力。',
      '',
      '想听听大家平时怎么拆分这类组件。',
      '',
      '- 作者信息独立成 `PostAuthor`',
      '- 媒体内容按类型拆成独立渲染器',
      '- 操作区只关心帖子状态和回调',
    ].join('\n'),
    stats: {
      likes: 86,
      comments: 4,
    },
  },
  {
    id: 'interface-color-study',
    authorUid: 'zhouyuan',
    communityId: 'design',
    publishedAt: '38 分钟前',
    title: '整理了一版新的界面配色，大家看看层次够不够清晰',
    contentMarkdown: [
      '整理了一版新的界面配色，大家看看层次够不够清晰。',
      '',
      '- 页面背景降低对比度',
      '- 卡片使用更轻的边框',
      '- 主要操作保留墨色强调',
      '',
      '> 目标是让内容层级先于装饰被看见。',
    ].join('\n'),
    stats: {
      likes: 128,
      comments: 3,
    },
  },
  {
    id: 'editor-immersive-demo',
    authorUid: 'zhaojingyan',
    communityId: 'showcase',
    publishedAt: '1 小时前',
    title: '两分钟演示一下新版编辑器的沉浸写作模式',
    contentMarkdown: [
      '两分钟演示一下新版编辑器的**沉浸写作模式**。',
      '',
      '```ts',
      'const shortcuts = ["⌘ B", "⌘ I", "⌘ K"];',
      '```',
      '',
      '你觉得写作时最应该隐藏哪些界面元素？',
    ].join('\n'),
    stats: {
      likes: 142,
      comments: 2,
    },
  },
  {
    id: 'library-evening-light',
    authorUid: 'linzhiyuan',
    communityId: 'campus',
    publishedAt: '2 小时前',
    title: '图书馆三楼靠窗的位置，最近傍晚的光线特别好',
    contentMarkdown: [
      '图书馆三楼靠窗的位置，最近傍晚的光线特别好。',
      '',
      '阳光会从书架侧面斜斜照进来，桌面上的影子拉得很长。',
      '',
      '> 适合带一杯热茶，安静地写完一整个下午。',
    ].join('\n'),
    stats: {
      likes: 73,
      comments: 2,
    },
  },
] satisfies ForumPost[];

export const defaultFavoritePostIds = [
  'feed-component-boundaries',
  'editor-immersive-demo',
] satisfies readonly string[];
