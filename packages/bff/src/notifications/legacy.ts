import { z } from 'zod';

import type { NotificationsApi } from './index';

interface RequestOptions {
  method?: 'GET' | 'POST';
  params?: object;
  body?: object;
  signal?: AbortSignal;
}

export type RequestJson = <T>(
  endpoint: `/${string}`,
  schema: z.ZodType<T>,
  options?: RequestOptions
) => Promise<T>;

const pageNumber = z.int().positive();
const listInput = z.object({ page: pageNumber, pageSize: pageNumber });
const messageId = z.string().regex(/^[1-9]\d*$/);
const readInput = z.object({ ids: z.array(messageId).min(1) });
const nullableString = z.string().nullable();
const epochMillis = z.int().min(-8.64e15).max(8.64e15);

const message = z.object({
  messageId,
  deliveryScope: z.enum(['DIRECT', 'ALL_USERS']),
  messageType: z.enum(['SYSTEM', 'NORMAL', 'RESOURCE_INTERACTION']),
  title: nullableString,
  content: nullableString,
  jumpUrl: nullableString,
  extra: nullableString,
  createTime: epochMillis,
  readTime: epochMillis.nullable(),
});

const messagePage = z.object({
  list: z.array(message),
  total: z.string().regex(/^\d+$/),
  page: pageNumber,
  size: pageNumber,
  totalPage: z.int().nonnegative(),
});

// 沿用原通知正文的 Markdown 转纯文本规则。
function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, (block) =>
      block
        .replace(/^```[^\n]*\n?/, '')
        .replace(/\n?```\s*$/, '')
        .trim()
    )
    .replace(/~~~[\s\S]*?~~~/g, (block) =>
      block
        .replace(/^~~~[^\n]*\n?/, '')
        .replace(/\n?~~~\s*$/, '')
        .trim()
    )
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/^\s{0,3}\[[^\]]+\]:\s+\S+.*$/gm, '')
    .replace(/^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/gm, '')
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\\([\\`*_[\]{}()#+\-.!|>])/g, '$1')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function createLegacyNotificationsApi(requestJson: RequestJson): NotificationsApi {
  return {
    async listNotifications(input, signal) {
      const validation = listInput.safeParse(input);
      if (!validation.success) throw new TypeError('invalid-input');
      const { page, pageSize } = validation.data;
      const responseSchema = messagePage.refine(
        (response) => response.page === page && response.size === pageSize
      );
      const data = await requestJson('/user/message/listMessages', responseSchema, {
        params: { page, size: pageSize },
        signal,
      });

      return {
        items: data.list.map((item) => ({
          id: item.messageId,
          kind: item.messageType,
          title: item.title?.trim() ?? '',
          text: toPlainText(item.content ?? ''),
          createdAt: item.createTime,
          isRead: Boolean(item.readTime),
          jumpUrl: item.jumpUrl?.trim() || null,
        })),
        nextPage: data.page < data.totalPage ? data.page + 1 : null,
      };
    },

    async markNotificationsRead(input) {
      const validation = readInput.safeParse(input);
      if (!validation.success) throw new TypeError('invalid-input');
      await requestJson('/user/message/readMessage', z.null(), {
        method: 'POST',
        body: { messageIds: [...new Set(validation.data.ids)] },
      });
    },
  };
}
