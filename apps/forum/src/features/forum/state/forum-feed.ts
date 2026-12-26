import { forumFeedPosts } from '../data';
import { parsePostAttachments, type PostAttachment } from '../lib/forum-attachments';
import type { ForumPost } from '../types/forum-post';

export { forumFeedPosts };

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
