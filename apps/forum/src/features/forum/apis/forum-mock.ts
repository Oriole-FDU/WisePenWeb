import { z } from 'zod';

import { fixtureAuthor, fixtureComments, fixturePosts } from '../data/forum-fixtures';
import { readLocalPosts } from '../state/forum-feed';
import {
  type Author,
  type Comment,
  commentInput,
  commentSchema,
  type Post,
  postInput,
  postSchema,
} from './forum-contract';

const storage = z.object({
  posts: z.array(postSchema.extend({ clientRequestId: z.string() })),
  comments: z.array(commentSchema.extend({ clientRequestId: z.string() })),
});
const storageKey = (uid: string) => `wisepen:forum:demo:v0:${uid}`;

export function resetForumDemo(uid: string) {
  localStorage.removeItem(storageKey(uid));
}

function success(data: unknown) {
  return { status: 200, body: { code: 200, key: null, msg: null, data } };
}
function failure(status: number, key: string, msg: string, data: unknown = null) {
  return { status, body: { code: status, key, msg, data } };
}
const notFound = () => failure(404, 'NOT_FOUND', '帖子不存在或已移除。');
const conflict = () => failure(409, 'STATE_CONFLICT', '提交内容已变化，请重新提交。');

function paginate<T extends { id: string }>(items: T[], params: URLSearchParams, total?: number) {
  const cursor = params.get('cursor');
  const start = cursor === null ? 0 : items.findIndex((item) => item.id === cursor) + 1;
  const limit = Number(params.get('limit') ?? 20);
  if ((cursor !== null && !start) || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return failure(422, 'VALIDATION_FAILED', '分页参数无效，请刷新页面。');
  }
  const page = items.slice(start, start + limit);
  const hasMore = start + limit < items.length;
  return success({ items: page, hasMore, nextCursor: hasMore ? page.at(-1)?.id : null, total });
}

function newestFirst(a: { createdAt: string }, b: { createdAt: string }) {
  return b.createdAt.localeCompare(a.createdAt);
}

interface MockRequest {
  method: 'GET' | 'POST';
  path: string;
  body?: unknown;
  viewer?: Author;
  canRead: (id: string) => boolean;
  isLocked: (id: string) => boolean;
}

// 只在论坛客户端内分发，不改写全局 fetch，也不向登录服务发送演示内容。
export function mockForumRequest({ method, path, viewer, body, canRead, isLocked }: MockRequest) {
  if (!viewer) return failure(401, 'AUTH_REQUIRED', '请重新登录。');
  const { pathname, searchParams } = new URL(path, 'https://forum.local');
  const key = storageKey(viewer.uid);
  const raw = localStorage.getItem(key);
  const saved = raw === null ? { posts: [], comments: [] } : storage.parse(JSON.parse(raw));
  const posts: Post[] = [...saved.posts, ...fixturePosts];
  const comments: Comment[] = [...saved.comments, ...fixtureComments];
  const counts = new Map<string, number>();
  for (const { postId } of comments) counts.set(postId, (counts.get(postId) ?? 0) + 1);
  function withCount(post: Post) {
    return postSchema.parse({
      ...post,
      stats: { ...post.stats, comments: counts.get(post.id) ?? 0 },
    });
  }
  if (method === 'GET' && pathname === '/api/forum/feed') {
    return paginate(
      posts
        .filter((post) => canRead(post.id))
        .sort(newestFirst)
        .map(withCount),
      searchParams
    );
  }
  if (method === 'POST' && pathname === '/api/forum/posts') {
    const input = postInput.safeParse(body);
    if (!input.success)
      return failure(422, 'VALIDATION_FAILED', '请检查标题和正文。', {
        errors: z.flattenError(input.error).fieldErrors,
      });
    const { title, contentMarkdown, clientRequestId } = input.data;
    const existing = saved.posts.find((item) => item.clientRequestId === clientRequestId);
    if (existing)
      return existing.title === title && existing.contentMarkdown === contentMarkdown
        ? success(withCount(existing))
        : conflict();
    const post = {
      id: crypto.randomUUID(),
      title,
      contentMarkdown,
      author: viewer,
      createdAt: new Date().toISOString(),
      stats: { likes: 0, comments: 0 },
    };
    saved.posts.unshift({ ...post, clientRequestId });
    localStorage.setItem(key, JSON.stringify(saved));
    return success(post);
  }
  const match = /^\/api\/forum\/posts\/([^/]+)(\/comments)?$/.exec(pathname);
  if (!match) return notFound();
  const postId = decodeURIComponent(match[1]);
  if (!canRead(postId)) return notFound();
  let post = posts.find((item) => item.id === postId);
  // 旧帖子仍可从历史与社区直达，但不混进单社区样例，也不随演示重置。
  if (!post) {
    const local = readLocalPosts().find((item) => item.id === postId);
    if (!local) return notFound();
    post = {
      ...local,
      author: fixtureAuthor(local.authorUid ?? 'local-user'),
      stats: { likes: 0, comments: 0 },
    };
  }
  if (!match[2]) return method === 'GET' ? success(withCount(post)) : notFound();
  const thread = comments.filter((item) => item.postId === postId);
  const roots = thread.filter((item) => item.parentId === null);
  if (method === 'GET') {
    const replies = new Map<string, Comment[]>();
    for (const item of thread.sort((a, b) => newestFirst(b, a))) {
      if (item.parentId === null) continue;
      const group = replies.get(item.parentId) ?? [];
      group.push(commentSchema.parse(item));
      replies.set(item.parentId, group);
    }
    return paginate(
      roots
        .sort(newestFirst)
        .map((root) => ({ ...commentSchema.parse(root), replies: replies.get(root.id) ?? [] })),
      searchParams,
      thread.length
    );
  }
  if (isLocked(postId)) return failure(409, 'STATE_CONFLICT', '帖子已锁定，暂时不能评论。');
  const input = commentInput.safeParse(body);
  if (!input.success)
    return failure(422, 'VALIDATION_FAILED', '请输入评论内容。', {
      errors: z.flattenError(input.error).fieldErrors,
    });
  const { content, parentId = null, clientRequestId } = input.data;
  if (parentId !== null && !roots.some((root) => root.id === parentId)) {
    return failure(422, 'VALIDATION_FAILED', '只能回复本帖的根评论。', {
      errors: { parentId: ['请选择本帖的根评论。'] },
    });
  }
  const existing = saved.comments.find(
    (item) => item.postId === postId && item.clientRequestId === clientRequestId
  );
  if (existing)
    return existing.content === content && existing.parentId === parentId
      ? success(commentSchema.parse(existing))
      : conflict();
  const comment = {
    id: crypto.randomUUID(),
    postId,
    parentId,
    content,
    author: viewer,
    createdAt: new Date().toISOString(),
  };
  saved.comments.unshift({ ...comment, clientRequestId });
  localStorage.setItem(key, JSON.stringify(saved));
  return success(comment);
}
