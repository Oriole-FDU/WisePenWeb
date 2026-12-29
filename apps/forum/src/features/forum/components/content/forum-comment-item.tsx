import { Avatar, AvatarFallback } from '@wisepen/base-components/components/avatar';
import { Button } from '@wisepen/base-components/components/button';
import { MessageCircle } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

import { userProfilePath } from '@/features/account';

import type { Comment } from '../../apis/forum-contract';
import { localPostPublishedAt } from '../../state/forum-feed';

interface ForumCommentItemProps {
  comment: Comment;
  children?: React.ReactNode;
  onReply?: () => void;
}

export const ForumCommentItem: React.FC<ForumCommentItemProps> = ({
  comment,
  children,
  onReply,
}) => {
  const { author, createdAt, content } = comment;
  return (
    <article className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <Avatar aria-hidden="true" size={comment.parentId ? 'sm' : 'default'}>
        <AvatarFallback>{Array.from(author.displayName)[0]}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link
            to={userProfilePath(author.username)}
            className="truncate rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {author.displayName}
          </Link>
          <time dateTime={createdAt} className="shrink-0 text-xs text-muted-foreground">
            {localPostPublishedAt(createdAt)}
          </time>
        </div>
        <p className="mt-2 mb-0 text-sm leading-6 wrap-anywhere whitespace-pre-wrap">{content}</p>
        {onReply && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 text-muted-foreground"
            onClick={onReply}
          >
            <MessageCircle aria-hidden="true" />
            回复
          </Button>
        )}
        {children}
      </div>
    </article>
  );
};
