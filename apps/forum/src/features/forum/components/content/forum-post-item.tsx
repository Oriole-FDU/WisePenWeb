import { Button } from '@wisepen/base-components/components/button';
import { Toggle } from '@wisepen/base-components/components/toggle';
import { cn } from 'cn';
import {
  Bookmark,
  Ellipsis,
  Heart,
  Image as ImageIcon,
  LockKeyhole,
  MessageCircle,
  Pin,
  Play,
  Share2,
} from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { type PublicProfile, UserAvatar } from '@/features/account';

import { forumCommunityPath } from '../../lib/forum-routes';
import { getForumCommunityById, useForumCommunities } from '../../state/forum-community';
import type { ForumPost, ForumPostContent } from '../../types/forum-post';
import { ForumCommunityAvatar } from '../community/forum-community-avatar';

interface ForumPostItemProps {
  body?: React.ReactNode;
  discussion?: React.ReactNode;
  author?: PublicProfile;
  authorHref?: string;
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

interface ImagePlaceholderProps {
  alt: string;
}

interface VideoPlaceholderProps {
  alt: string;
  duration: string;
}

interface PostBodyProps {
  content: ForumPostContent;
}

const ImagePlaceholder: React.FC<ImagePlaceholderProps> = ({ alt }) => {
  return (
    <div
      role="img"
      aria-label={alt}
      className="relative aspect-[16/9] overflow-hidden rounded-md border border-neutral-200 bg-neutral-100"
    >
      <div className="absolute inset-0 bg-linear-to-br from-neutral-100 via-neutral-50 to-white" />
      <div className="absolute -top-16 -left-10 size-56 rounded-full bg-white/80 blur-3xl" />
      <div className="absolute right-0 -bottom-20 size-64 rounded-full bg-neutral-200/60 blur-3xl" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-neutral-200 bg-white/80 text-neutral-600 shadow-sm backdrop-blur-sm">
          <ImageIcon aria-hidden="true" className="size-6" />
        </div>
        <span className="text-sm font-medium text-neutral-600">图片占位</span>
        <span className="max-w-sm text-xs text-neutral-500">{alt}</span>
      </div>
    </div>
  );
};

const VideoPlaceholder: React.FC<VideoPlaceholderProps> = ({ alt, duration }) => {
  return (
    <div
      role="img"
      aria-label={alt}
      className="relative aspect-video overflow-hidden rounded-md bg-linear-to-br from-neutral-900 via-neutral-950 to-neutral-900 text-white"
    >
      <div className="absolute -top-8 -left-12 size-56 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute right-0 -bottom-16 size-64 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <span className="flex size-14 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
          <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />
        </span>
        <span className="text-sm font-medium text-white/90">视频占位</span>
      </div>
      <span className="absolute right-3 bottom-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white tabular-nums">
        {duration}
      </span>
    </div>
  );
};

const PostBody: React.FC<PostBodyProps> = ({ content }) => {
  if (content.kind === 'image') {
    return <ImagePlaceholder alt={content.alt} />;
  }
  if (content.kind === 'video') {
    return <VideoPlaceholder alt={content.alt} duration={content.duration} />;
  }
  return <p className="m-0 text-[15px] leading-7 text-foreground">{content.excerpt}</p>;
};

export const ForumPostItem: React.FC<ForumPostItemProps> = ({
  body,
  discussion,
  author,
  authorHref,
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
        className="wrap-anywhere mt-3 mb-0 text-lg leading-7 font-semibold tracking-tight text-foreground decoration-current decoration-1 underline-offset-[3px] group-hover/post-link:underline group-focus-visible/post-link:underline sm:text-xl sm:leading-8"
      >
        {post.title}
      </h2>
      <div className="mt-2.5 wrap-anywhere">{body ?? <PostBody content={post.content} />}</div>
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
              {!discussion && (
                <span aria-hidden="true" className="text-xs text-muted-foreground">
                  ·
                </span>
              )}
            </>
          )}
          {!discussion && (
            <Link
              to={forumCommunityPath(community.slug)}
              className="group/community inline-flex min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              <ForumCommunityAvatar community={community} size="sm" />
              <span className="truncate text-sm font-semibold text-foreground group-hover/community:underline group-hover/community:underline-offset-[3px]">
                {community.name}
              </span>
            </Link>
          )}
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
        {href ? (
          <Link
            to={href}
            className="group/post-link block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            {postContent}
          </Link>
        ) : (
          postContent
        )}
        {discussion ? (
          <footer className="mt-4 flex text-sm text-muted-foreground">{discussion}</footer>
        ) : (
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
        )}
      </div>
    </article>
  );
};
