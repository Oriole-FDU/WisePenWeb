import type { Author, Comment, Post } from '../apis/forum-contract';
import { forumCommentsByPost } from './comments';
import { forumFeedPosts } from './posts';

const names: Record<string, string> = {
  chenyu: '陈屿',
  linzhiyuan: '林知远',
  zhouyuan: '周予安',
  suhe: '苏禾',
};
export function fixtureAuthor(username: string): Author {
  return { uid: username, username, displayName: names[username] ?? username };
}

const bodies: Record<string, string> = {
  'feed-component-boundaries':
    '## 目前的拆法\n\n- 页面决定点开后去哪里。\n- 卡片只管排版，接收展示数据和回调。\n- 图片和视频共用一个媒体区域。\n\n遇到的难点是**收藏状态**：从详情页返回时，是让卡片自己更新，还是让两个页面读同一份数据？',
  'interface-color-study':
    '试着去掉了背景色，只用字重和留白区分内容。标题用半粗体，正文用常规字重，时间和计数再浅一档。\n\n在手机上看，时间会不会太淡？',
  'editor-immersive-demo':
    '这版收起了侧栏和顶部工具，选中文字时才出现格式菜单。\n\n按 `Esc` 就能回到原来的布局，光标仍会停在刚才的位置。',
  'library-evening-light':
    '西侧第三排能看到操场和落日。四点多过去还有空位，五点半之后光线就暗了。\n\n想安静看书的话，记得带上台灯。',
};

// 固定时间线，翻页和刷新不会改变样例的顺序。
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 28, 8, minutes)).toISOString();
export const fixturePosts: Post[] = [
  {
    id: 'winter-reading',
    author: fixtureAuthor('suhe'),
    createdAt: at(120),
    title: '期末一起去图书馆？整理了三个安静的自习区',
    contentMarkdown:
      '这周把东楼的自习区走了一遍。想找插座、背书或是和同学讨论，可以按下面的路线选座。\n\n## 按学习方式选座\n\n- **安静阅读**：三楼北侧，远离电梯，上午光线最好。\n- **带电脑**：二楼长桌，每两个座位之间有一个插座。\n- **小组讨论**：一楼研讨间，记得提前预约。\n\n> 离开时请带走随身物品，把座位留给下一位同学。',
    stats: { likes: 0, comments: 0 },
  },
  {
    id: 'campus-walk',
    author: fixtureAuthor('chenyu'),
    createdAt: at(60),
    title: '周六的校园散步，从老校门走到湖边',
    contentMarkdown:
      '下午三点在老校门碰头，沿着梧桐路走到湖边，全程大约四十分钟。欢迎带上相机，路上一起拍几张冬天的校园。',
    stats: { likes: 0, comments: 0 },
  },
  ...forumFeedPosts.map((post, index) => ({
    id: post.id,
    author: fixtureAuthor(post.authorUid),
    title: post.title,
    stats: post.stats,
    createdAt: at(-60 * index),
    contentMarkdown: [post.content.kind === 'text' ? post.content.excerpt : '', bodies[post.id]]
      .filter(Boolean)
      .join('\n\n'),
  })),
];

export const fixtureComments: Comment[] = [
  ['north', 'zhouyuan', '三楼北侧周末也开放吗？'],
  ['open', 'suhe', '开放，早上八点半可以进馆。', 'north'],
  ['desk', 'linzhiyuan', '二楼靠窗的长桌还有阅读灯，晚自习很方便。'],
  ['booking', 'chenyu', '研讨间可以提前一天预约，四个人一起去刚刚好。'],
].map(([id, username, content, parentId], index) => ({
  id,
  postId: 'winter-reading',
  parentId: parentId ?? null,
  author: fixtureAuthor(username),
  content,
  createdAt: at(130 + index * 10),
}));

// 旧样例含三级回复，统一归到所属根评论下。
for (const post of fixturePosts) {
  let minute = 0;
  for (const root of forumCommentsByPost[post.id] ?? []) {
    const thread = [root];
    for (const item of thread) {
      thread.push(...(item.replies ?? []));
      fixtureComments.push({
        id: item.id,
        postId: post.id,
        parentId: item === root ? null : root.id,
        author: fixtureAuthor(item.author.uid ?? item.author.username),
        content: item.content,
        createdAt: new Date(Date.parse(post.createdAt) + ++minute * 60_000).toISOString(),
      });
    }
  }
}
