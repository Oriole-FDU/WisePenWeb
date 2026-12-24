import { Avatar, AvatarFallback, AvatarImage } from '@wisepen/base-components/components/avatar';
import { Button } from '@wisepen/base-components/components/button';
import { Toggle } from '@wisepen/base-components/components/toggle';
import { cn } from 'cn';
import { Ellipsis, Heart, MessageCircle } from 'lucide-react';
import * as React from 'react';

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
  const [liked, setLiked] = React.useState(false);
  const initial = Array.from(comment.author.username)[0] ?? '?';
  const likeCount = comment.likes + (liked ? 1 : 0);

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
            <span className="text-sm font-medium text-foreground">{comment.author.username}</span>
            <time className="text-xs text-muted-foreground">{comment.publishedAt}</time>
          </div>
          <p className="mt-1.5 mb-0 text-sm leading-6 text-foreground">{comment.content}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5">
              <Toggle
                pressed={liked}
                onPressedChange={setLiked}
                size="sm"
                aria-label={liked ? '取消点赞' : '点赞评论'}
                className="rounded-full px-2 text-muted-foreground hover:bg-muted hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary"
              >
                <Heart aria-hidden="true" className={liked ? 'fill-current' : undefined} />
                <span className="text-xs tabular-nums">{likeCount}</span>
              </Toggle>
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
            </div>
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
