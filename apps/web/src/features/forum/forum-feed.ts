import type { ForumPost } from './forum-post';

export const forumFeedPosts: ForumPost[] = [
  {
    id: 'feed-component-boundaries',
    forum: '前端开发',
    publishedAt: '12 分钟前',
    title: '大家会怎么划分论坛信息流的组件边界？',
    content: {
      kind: 'text',
      excerpt:
        '最近在重构社区的帖子卡片，发现作者信息、媒体内容和底部操作如果都揉在一起，复用起来会很吃力。想听听大家平时怎么拆分这类组件。',
    },
    stats: {
      likes: 86,
      comments: 24,
    },
  },
  {
    id: 'interface-color-study',
    forum: '设计交流',
    publishedAt: '38 分钟前',
    title: '整理了一版新的界面配色，大家看看层次够不够清晰',
    content: {
      kind: 'image',
      alt: '新版界面配色与卡片层次预览',
    },
    stats: {
      likes: 128,
      comments: 31,
    },
  },
  {
    id: 'editor-immersive-demo',
    forum: '作品分享',
    publishedAt: '1 小时前',
    title: '两分钟演示一下新版编辑器的沉浸写作模式',
    content: {
      kind: 'video',
      alt: '沉浸写作模式演示视频',
      duration: '02:18',
    },
    stats: {
      likes: 142,
      comments: 36,
    },
  },
  {
    id: 'library-evening-light',
    forum: '校园生活',
    publishedAt: '2 小时前',
    title: '图书馆三楼靠窗的位置，最近傍晚的光线特别好',
    content: {
      kind: 'image',
      alt: '傍晚图书馆靠窗座位的校园随手拍',
    },
    stats: {
      likes: 73,
      comments: 15,
    },
  },
];
