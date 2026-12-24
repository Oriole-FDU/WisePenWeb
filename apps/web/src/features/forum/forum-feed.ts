import type { ForumPost } from './forum-post';

export const forumFeedPosts: ForumPost[] = [
  {
    id: 'feed-component-boundaries',
    authorUid: 'zhaojingyan',
    communityId: 'frontend',
    publishedAt: '12 分钟前',
    title: '大家会怎么划分社区信息流的组件边界？',
    content: {
      kind: 'text',
      excerpt:
        '最近在重构社区的帖子卡片，发现作者信息、媒体内容和底部操作如果都揉在一起，复用起来会很吃力。想听听大家平时怎么拆分这类组件。',
    },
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
    content: {
      kind: 'image',
      alt: '新版界面配色与卡片层次预览',
    },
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
    content: {
      kind: 'video',
      alt: '沉浸写作模式演示视频',
      duration: '02:18',
    },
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
    content: {
      kind: 'image',
      alt: '傍晚图书馆靠窗座位的校园随手拍',
    },
    stats: {
      likes: 73,
      comments: 2,
    },
  },
];

export function getForumPostsByAuthor(authorUid: string): ForumPost[] {
  return forumFeedPosts.filter((post) => post.authorUid === authorUid);
}
