import { z } from 'zod';

const text = z.string().trim().min(1);
export const authorSchema = z.object({ uid: text, username: text, displayName: text });
export const postSchema = z.object({
  id: text,
  author: authorSchema,
  title: text,
  contentMarkdown: z.string(),
  createdAt: z.iso.datetime(),
  stats: z.object({ comments: z.int().nonnegative(), likes: z.int().nonnegative() }),
});
export const commentSchema = z.object({
  id: text,
  postId: text,
  parentId: text.nullable(),
  author: authorSchema,
  content: text,
  createdAt: z.iso.datetime(),
});
const page = z.object({ nextCursor: text.nullable(), hasMore: z.boolean() });
export const feedSchema = page.extend({ items: z.array(postSchema) });
export const commentsSchema = page.extend({
  items: z.array(commentSchema.extend({ replies: z.array(commentSchema) })),
  total: z.int().nonnegative(),
});
export const postInput = z.strictObject({
  title: z
    .string()
    .trim()
    .refine((value) => {
      const length = Array.from(value).length;
      return length >= 5 && length <= 80;
    }, '标题需为 5–80 个字符'),
  contentMarkdown: z.string().refine((value) => Boolean(value.trim()), '请输入正文'),
  clientRequestId: text,
});
export const commentInput = z.strictObject({
  content: text,
  parentId: text.optional(),
  clientRequestId: text,
});
export type Author = z.infer<typeof authorSchema>;
export type Post = z.infer<typeof postSchema>;
export type Comment = z.infer<typeof commentSchema>;
