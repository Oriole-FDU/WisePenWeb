import { Avatar, AvatarFallback, AvatarImage } from '@wisepen/base-components/components/avatar';
import { Button } from '@wisepen/base-components/components/button';
import { cn } from 'cn';
import { Ellipsis, MessageCircle } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';
import { userProfilePath } from '@/features/account';

import type { ForumComment } from '../forum-comment';

interface ForumCommentItemProps {
  comment: ForumComment;
  depth?: number;
  onMore?: (commentId: string) => void;
  onReply?: (commentId: string) => void;
}

export const ForumCommentItem: React.FC<ForumCommentItemProps> = ({
  comment,
  depth = 0,
  onMore,
  onReply,
}) => {
  const initial = Array.from(comment.author.username)[0] ?? '?';

  return (
    <article
      className={cn(
        depth === 0 ? 'py-4 first:pt-0 last:pb-0' : 'py-4 first:pt-3 last:pb-0',
      )}
    >
      <div className="flex gap-3">
        <Avatar aria-hidden="true" size={depth === 0 ? 'default' : 'sm'} className="mt-0.5">
          {comment.author.avatarUrl && <AvatarImage src={comment.author.avatarUrl} alt="" />}
          <AvatarFallback className={cn('font-medium', comment.author.avatarClassName)}>
            {initial}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {comment.author.uid ? (
              <Link
                to={userProfilePath(comment.author.uid)}
                className="rounded-sm text-sm font-medium text-foreground underline-offset-[3px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {comment.author.username}
              </Link>
            ) : (
              <span className="text-sm font-medium text-foreground">{comment.author.username}</span>
            )}
            <time className="text-xs text-muted-foreground">{comment.publishedAt}</time>
          </div>
          <p className="mt-1.5 mb-0 text-sm leading-6 text-foreground">{comment.content}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="回复评论"
              title="回复"
              onClick={() => onReply?.(comment.id)}
              className="rounded-full px-2 text-muted-foreground hover:text-foreground"
            >
              <MessageCircle aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="更多评论操作"
              title="更多"
              onClick={() => onMore?.(comment.id)}
              className="rounded-full text-muted-foreground hover:text-foreground"
            >
              <Ellipsis aria-hidden="true" />
            </Button>
          </div>
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-2 border-l border-border pl-4 sm:pl-5">
              <div className="divide-y divide-border">
                {comment.replies.map((reply) => (
                  <ForumCommentItem
                    key={reply.id}
                    comment={reply}
                    depth={depth + 1}
                    onMore={onMore}
                    onReply={onReply}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
