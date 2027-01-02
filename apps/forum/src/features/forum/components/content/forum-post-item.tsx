import { Button } from '@wisepen/base-components/components/button';
import { Toggle } from '@wisepen/base-components/components/toggle';
import { RichTextEditor } from '@wisepen/rich-text';
import { cn } from 'cn';
import { Bookmark, Ellipsis, Heart, LockKeyhole, MessageCircle, Pin, Share2 } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { type PublicProfile, UserAvatar } from '@/features/account';

import { forumCommunityPath } from '../../lib/forum-routes';
import { getForumCommunityById, useForumCommunities } from '../../state/forum-community';
import type { ForumPost } from '../../types/forum-post';
import { ForumCommunityAvatar } from '../community/forum-community-avatar';

interface ForumPostItemProps {
  author?: PublicProfile;
  authorHref?: string;
  contentMode?: 'preview' | 'full';
  defaultBookmarked?: boolean;
  href?: string;
  locked?: boolean;
  pinned?: boolean;
  post: ForumPost;
  onBookmarkChange?: (bookmarked: boolean) => void;
  onComment?: (postId: string) => void;
  onMore?: (postId: string) => void;
  onShare?: (postId: string) => void;
}

interface PostBodyProps {
  contentMarkdown: string;
  postId: string;
  previewLines?: number;
  title: string;
}

const PostBody: React.FC<PostBodyProps> = ({ contentMarkdown, postId, previewLines, title }) => (
  <RichTextEditor
    frame="plain"
    id={`forum-post-content-${postId}`}
    ariaLabel={`${title}正文`}
    initialMarkdown={contentMarkdown}
    previewLines={previewLines}
    readOnly
    onChange={() => undefined}
  />
);

export const ForumPostItem: React.FC<ForumPostItemProps> = ({
  author,
  authorHref,
  contentMode = 'preview',
  defaultBookmarked = false,
  href,
  locked = false,
  pinned = false,
  post,
  onBookmarkChange,
  onComment,
  onMore,
  onShare,
}) => {
  const [liked, setLiked] = React.useState(false);
  const [bookmarked, setBookmarked] = React.useState(defaultBookmarked);
  const likeCount = post.stats.likes + (liked ? 1 : 0);
  const titleId = `post-title-${post.id}`;
  const communities = useForumCommunities();
  const community =
    communities.find((item) => item.id === post.communityId) ??
    getForumCommunityById(post.communityId);
  const postContent = (
    <>
      <h2
        id={titleId}
        className="mt-3 mb-0 text-lg leading-7 font-semibold tracking-tight text-foreground decoration-current decoration-1 underline-offset-[3px] group-hover/post-link:underline group-focus-visible/post-link:underline sm:text-xl sm:leading-8"
      >
        {href ? (
          <Link
            to={href}
            className="group/post-link rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            {post.title}
          </Link>
        ) : (
          post.title
        )}
      </h2>
      <div className="mt-2.5">
        <PostBody
          contentMarkdown={post.contentMarkdown}
          postId={post.id}
          previewLines={contentMode === 'full' ? undefined : 3}
          title={post.title}
        />
      </div>
    </>
  );

  return (
    <article id={`post-${post.id}`} aria-labelledby={titleId} className="py-1 first:pt-0 last:pb-0">
      <div
        className={cn(
          'rounded-lg px-4 py-2',
          href &&
            'transition-colors duration-150 hover:bg-neutral-50 focus-within:bg-neutral-50 active:bg-neutral-100'
        )}
      >
        <header className="flex min-w-0 items-center gap-1.5">
          {author && authorHref && (
            <>
              <Link
                to={authorHref}
                aria-label={`查看 ${author.displayName} 的主页`}
                className="group/author inline-flex min-w-0 items-center gap-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                <UserAvatar profile={author} size="sm" />
                <span className="truncate text-sm font-medium text-foreground group-hover/author:underline group-hover/author:underline-offset-[3px]">
                  {author.displayName}
                </span>
              </Link>
              <span aria-hidden="true" className="text-xs text-muted-foreground">
                ·
              </span>
            </>
          )}
          <Link
            to={forumCommunityPath(community.slug)}
            className="group/community inline-flex min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <ForumCommunityAvatar community={community} size="sm" />
            <span className="truncate text-sm font-semibold text-foreground group-hover/community:underline group-hover/community:underline-offset-[3px]">
              {community.name}
            </span>
          </Link>
          {pinned && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-signal-soft px-2 py-0.5 text-[11px] font-medium text-signal-ink">
              <Pin aria-hidden="true" className="size-3" />
              置顶
            </span>
          )}
          {locked && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              <LockKeyhole aria-hidden="true" className="size-3" />
              已锁定
            </span>
          )}
          <span aria-hidden="true" className="text-xs text-muted-foreground">
            ·
          </span>
          <time className="shrink-0 text-xs text-muted-foreground">{post.publishedAt}</time>
        </header>
        {postContent}
        <footer className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5">
            <Toggle
              pressed={liked}
              onPressedChange={setLiked}
              size="sm"
              aria-label={liked ? '取消点赞' : '点赞'}
              className="rounded-full px-2.5 text-muted-foreground hover:bg-muted hover:text-foreground aria-pressed:bg-signal-soft aria-pressed:text-signal-ink hover:aria-pressed:bg-signal-soft hover:aria-pressed:text-signal-ink"
            >
              <Heart aria-hidden="true" className={liked ? 'fill-current' : undefined} />
              <span className="tabular-nums">{likeCount}</span>
            </Toggle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`查看评论，共 ${post.stats.comments} 条`}
              onClick={() => onComment?.(post.id)}
              className="rounded-full px-2.5 text-muted-foreground hover:text-foreground"
            >
              <MessageCircle aria-hidden="true" />
              <span className="tabular-nums">{post.stats.comments}</span>
            </Button>
          </div>
          <div className="flex items-center gap-0.5">
            <Toggle
              pressed={bookmarked}
              onPressedChange={(nextBookmarked) => {
                setBookmarked(nextBookmarked);
                onBookmarkChange?.(nextBookmarked);
              }}
              size="sm"
              aria-label={bookmarked ? '取消收藏' : '收藏'}
              className="size-7 min-w-0 rounded-full px-0 text-muted-foreground hover:bg-muted hover:text-foreground aria-pressed:bg-signal-soft aria-pressed:text-signal-ink hover:aria-pressed:bg-signal-soft hover:aria-pressed:text-signal-ink"
            >
              <Bookmark aria-hidden="true" className={bookmarked ? 'fill-current' : undefined} />
            </Toggle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="分享帖子"
              onClick={() => onShare?.(post.id)}
              className="rounded-full text-muted-foreground hover:text-foreground"
            >
              <Share2 aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="更多操作"
              title="更多操作"
              onClick={() => onMore?.(post.id)}
              className="rounded-full text-muted-foreground hover:text-foreground"
            >
              <Ellipsis aria-hidden="true" />
            </Button>
          </div>
        </footer>
      </div>
    </article>
  );
};
