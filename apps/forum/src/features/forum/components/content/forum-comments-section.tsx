import { useInfiniteQuery } from '@tanstack/react-query';
import { Button } from '@wisepen/base-components/components/button';
import { Textarea } from '@wisepen/base-components/components/textarea';
import * as React from 'react';

import { UserAvatar } from '@/features/account';

import { ForumApiError } from '../../apis/forum-api';
import type { Comment } from '../../apis/forum-contract';
import { useForumApi } from '../../state/use-forum-api';
import { ForumCommentItem } from './forum-comment-item';

interface ForumCommentsSectionProps {
  postId: string;
  count: number;
  readOnlyMessage?: string;
}

export const ForumCommentsSection: React.FC<ForumCommentsSectionProps> = ({
  postId,
  count,
  readOnlyMessage,
}) => {
  const { api, key, enabled, refresh } = useForumApi();
  const [draft, setDraft] = React.useState('');
  const [reply, setReply] = React.useState('');
  const [target, setTarget] = React.useState<Comment | null>(null);
  const [error, setError] = React.useState('');
  const input = React.useRef<HTMLTextAreaElement>(null);
  const comments = useInfiniteQuery({
    queryKey: [...key, 'comments', postId],
    enabled,
    retry: false,
    queryFn: ({ pageParam }) => api.comments(postId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  const roots = comments.data?.pages.flatMap((page) => page.items) ?? [];
  const content = target ? reply : draft;
  const canSubmit = enabled && !readOnlyMessage && Boolean(content.trim()) && !comments.isFetching;
  function selectReply(root: Comment | null) {
    if (target?.id !== root?.id) setReply('');
    setError('');
    setTarget(root);
    input.current?.focus({ preventScroll: true });
    input.current?.scrollIntoView({ block: 'center' });
  }
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    try {
      api.comment(postId, { content, parentId: target?.id, clientRequestId: crypto.randomUUID() });
      if (target) setReply('');
      else setDraft('');
      setError('');
      setTarget(null);
      void refresh();
      if (target)
        document.getElementById(`thread-${target.id}`)?.scrollIntoView({ block: 'center' });
    } catch (error) {
      setError(
        error instanceof ForumApiError
          ? error.message
          : '未能发送，内容已保留。请检查浏览器存储后重试。'
      );
    }
  }
  return (
    <section
      id="comments"
      aria-labelledby="forum-comments-title"
      className="mt-4 scroll-mt-16 border-t px-4 py-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <h2 id="forum-comments-title" className="m-0 text-base font-semibold">
          评论
        </h2>
        <span aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {comments.data?.pages[0].total ?? count}
        </span>
      </div>
      {readOnlyMessage ? (
        <p className="text-sm text-muted-foreground">{readOnlyMessage}</p>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-4">
          <UserAvatar />
          <div className="min-w-0 flex-1">
            {target && (
              <p className="mb-2 truncate text-sm text-muted-foreground">
                回复 {target.author.displayName}：{target.content}
              </p>
            )}
            <Textarea
              ref={input}
              value={content}
              onChange={(event) => (target ? setReply : setDraft)(event.target.value)}
              placeholder={target ? '写下你的回复…' : '写下你的评论…'}
              aria-label={target ? '回复内容' : '评论内容'}
              className="min-h-20 resize-none"
            />
            {error && (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="mt-2 flex justify-end gap-2">
              {target && (
                <Button type="button" size="sm" variant="ghost" onClick={() => selectReply(null)}>
                  取消回复
                </Button>
              )}
              <Button type="submit" size="sm" disabled={!canSubmit}>
                {target ? '发表回复' : '发表评论'}
              </Button>
            </div>
          </div>
        </form>
      )}
      <div className="mt-6 divide-y divide-border">
        {roots.map((root) => (
          <div key={root.id} id={`thread-${root.id}`} className="scroll-mt-16 py-4 first:pt-0">
            <ForumCommentItem
              comment={root}
              onReply={readOnlyMessage ? undefined : () => selectReply(root)}
            >
              {root.replies.length > 0 && (
                <div className="mt-2 divide-y divide-border border-l pl-4">
                  {root.replies.map((item) => (
                    <ForumCommentItem key={item.id} comment={item} />
                  ))}
                </div>
              )}
            </ForumCommentItem>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2 py-4 text-sm text-muted-foreground">
        {comments.isError ? (
          <>
            <p role="alert">评论加载失败。</p>
            <Button variant="outline" onClick={() => void comments.refetch()}>
              重试
            </Button>
          </>
        ) : comments.isPending ? (
          '正在加载评论…'
        ) : comments.hasNextPage ? (
          <Button
            variant="outline"
            disabled={comments.isFetching}
            onClick={() => void comments.fetchNextPage()}
          >
            加载更多评论
          </Button>
        ) : (
          !roots.length && '还没有评论。'
        )}
      </div>
    </section>
  );
};
