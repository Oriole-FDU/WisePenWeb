import { Button } from '@wisepen/base-components/components/button';
import { Textarea } from '@wisepen/base-components/components/textarea';
import * as React from 'react';
import { UserAvatar, useCurrentUserDisplayName } from '@/features/account';

import type { ForumComment } from '../forum-comment';
import { ForumCommentItem } from './forum-comment-item';

interface ForumCommentsSectionProps {
  initialComments: ForumComment[];
  readOnly?: boolean;
  readOnlyMessage?: string;
}

function countComments(comments: ForumComment[]): number {
  return comments.reduce(
    (total, comment) => total + 1 + countComments(comment.replies ?? []),
    0,
  );
}

export const ForumCommentsSection: React.FC<ForumCommentsSectionProps> = ({
  initialComments,
  readOnly = false,
  readOnlyMessage,
}) => {
  const [comments, setComments] = React.useState(initialComments);
  const [draft, setDraft] = React.useState('');
  const displayName = useCurrentUserDisplayName();
  const canSubmit = !readOnly && draft.trim().length > 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly) return;
    const content = draft.trim();
    if (!content) return;

    setComments((current) => [
      {
        id: `local-comment-${Date.now()}`,
        author: {
          username: displayName ?? '我',
          avatarClassName: 'bg-neutral-100 text-neutral-700',
        },
        publishedAt: '刚刚',
        content,
      },
      ...current,
    ]);
    setDraft('');
  }

  return (
    <section
      aria-labelledby="forum-comments-title"
      className="mt-2 border-t px-4 pt-6 pb-10"
    >
      <div className="mb-4 flex items-center gap-2">
        <h2 id="forum-comments-title" className="m-0 text-base font-semibold text-foreground">
          评论
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">
          {countComments(comments)}
        </span>
      </div>
      {readOnly ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
          {readOnlyMessage ?? '评论已锁定，暂时不能发表新评论。'}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <div className="pt-0.5">
            <UserAvatar />
          </div>
          <div className="min-w-0 flex-1">
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="写下你的评论…"
              aria-label="评论内容"
              className="min-h-20 resize-none bg-white"
            />
            <div className="mt-2 flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={!canSubmit}
                className="rounded-full px-3.5"
              >
                发表评论
              </Button>
            </div>
          </div>
        </form>
      )}
      <div className="mt-6 divide-y divide-border">
        {comments.length > 0 ? (
          comments.map((comment) => <ForumCommentItem key={comment.id} comment={comment} />)
        ) : (
          <p className="m-0 py-6 text-center text-sm text-muted-foreground">
            {readOnly ? '还没有评论。' : '还没有评论，来说点什么吧。'}
          </p>
        )}
      </div>
    </section>
  );
};
