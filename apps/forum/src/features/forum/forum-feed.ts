import { parsePostAttachments, type PostAttachment } from './forum-attachments';
import type { ForumPost } from './forum-post';

const LOCAL_POSTS_KEY = 'wisepen:forum:local-posts';

export interface LocalForumPost {
  id: string;
  title: string;
  communityId: string;
  contentMarkdown: string;
  attachments: PostAttachment[];
  createdAt: string;
  authorUid?: string;
}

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

function isLocalForumPost(value: unknown): value is {
  id: string;
  title: string;
  communityId: string;
  contentMarkdown: string;
  createdAt: string;
  authorUid?: string;
  attachments?: unknown;
} {
  return (
    value !== null &&
    typeof value === 'object' &&
    'id' in value &&
    typeof value.id === 'string' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'communityId' in value &&
    typeof value.communityId === 'string' &&
    'contentMarkdown' in value &&
    typeof value.contentMarkdown === 'string' &&
    'createdAt' in value &&
    typeof value.createdAt === 'string'
  );
}

function readLocalPosts(): LocalForumPost[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_POSTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isLocalForumPost)
      .map((post) => ({
        id: post.id,
        title: post.title,
        communityId: post.communityId,
        contentMarkdown: post.contentMarkdown,
        createdAt: post.createdAt,
        authorUid: post.authorUid,
        attachments: parsePostAttachments(post.attachments),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

function localPostPublishedAt(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt;
  const elapsed = Date.now() - date.getTime();
  if (elapsed < 60_000) return '刚刚';
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(date);
}

function markdownExcerpt(markdown: string): string {
  return (
    markdown
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[#>*_`~-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180) || '（无正文）'
  );
}

export function saveLocalPost(post: LocalForumPost): void {
  try {
    const existing = readLocalPosts();
    const next = [post, ...existing.filter((item) => item.id !== post.id)];
    window.localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(next));
  } catch {
    // 本地存储不可用时不影响发布结果在当前页面展示。
  }
}

export function readForumFeedPosts(): ForumPost[] {
  const localPosts: ForumPost[] = readLocalPosts().map((post) => ({
    id: post.id,
    authorUid: post.authorUid ?? 'local-user',
    communityId: post.communityId,
    publishedAt: localPostPublishedAt(post.createdAt),
    title: post.title,
    content: {
      kind: 'text',
      excerpt: markdownExcerpt(post.contentMarkdown),
    },
    stats: {
      likes: 0,
      comments: 0,
    },
  }));
  return [...localPosts, ...forumFeedPosts];
}

export function getForumPostsByCommunity(communityId: string): ForumPost[] {
  return readForumFeedPosts().filter((post) => post.communityId === communityId);
}

export function getForumCommunityPostCount(communityId: string): number {
  return getForumPostsByCommunity(communityId).length;
}

export function getForumPostById(postId: string): ForumPost | undefined {
  return readForumFeedPosts().find((post) => post.id === postId);
}

export function getForumPostsByAuthor(authorUid: string): ForumPost[] {
  return readForumFeedPosts().filter((post) => post.authorUid === authorUid);
}
