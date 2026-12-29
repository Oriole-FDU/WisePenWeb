import { z } from 'zod';

import type { commentInput, postInput } from './forum-contract';
import {
  type Author,
  commentSchema,
  commentsSchema,
  feedSchema,
  postSchema,
} from './forum-contract';
import { mockForumRequest, resetForumDemo } from './forum-mock';

const envelope = z.object({
  code: z.number(),
  key: z.string().nullable(),
  msg: z.string().nullable(),
  data: z.unknown(),
});

export class ForumApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

interface ForumContext {
  viewer: Author;
  canAct: () => boolean;
  canRead: (id: string) => boolean;
  isLocked: (id: string) => boolean;
}

export function createForumApi(context: ForumContext) {
  function request<T>(path: string, schema: z.ZodType<T>, body?: object): T {
    const response = mockForumRequest({
      ...context,
      viewer: context.canAct() ? context.viewer : undefined,
      method: body ? 'POST' : 'GET',
      path,
      body,
    });
    const result = envelope.parse(response.body);
    if (response.status !== 200 || result.code !== 200)
      throw new ForumApiError(response.status, result.msg ?? '操作失败，请重试。');
    return schema.parse(result.data);
  }
  function page(cursor: string | null, limit: number) {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor !== null) params.set('cursor', cursor);
    return `?${params}`;
  }
  const postPath = (id: string) => `/api/forum/posts/${encodeURIComponent(id)}`;
  return {
    feed: (cursor: string | null) => request(`/api/forum/feed${page(cursor, 3)}`, feedSchema),
    post: (id: string) => request(postPath(id), postSchema),
    publish: (input: z.input<typeof postInput>) => request('/api/forum/posts', postSchema, input),
    comments: (id: string, cursor: string | null) =>
      request(`${postPath(id)}/comments${page(cursor, 2)}`, commentsSchema),
    comment: (id: string, input: z.input<typeof commentInput>) =>
      request(`${postPath(id)}/comments`, commentSchema, input),
    reset: () => {
      if (!context.canAct()) throw new Error('请重新登录。');
      resetForumDemo(context.viewer.uid);
    },
  };
}
