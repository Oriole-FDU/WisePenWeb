import { Button } from '@wisepen/base-components/components/button';
import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import { LockKeyhole, Pin, RotateCcw, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { forumPostPath } from '../../lib/forum-routes';
import { useForumCommunityStore } from '../../state/forum-community';
import { getForumPostsByCommunity } from '../../state/forum-feed';
import { getPostModeration, useForumPostModerationStore } from '../../state/forum-moderation';
import type { ForumCommunity } from '../../types/forum-community';

type ContentFilter = 'all' | 'pinned' | 'removed';

interface ForumCommunityManageContentProps {
  canModerate: boolean;
  community: ForumCommunity;
}

export const ForumCommunityManageContent: React.FC<ForumCommunityManageContentProps> = ({
  canModerate,
  community,
}) => {
  const [filter, setFilter] = React.useState<ContentFilter>('all');
  const entries = useForumPostModerationStore((state) => state.entries);
  const setPinned = useForumPostModerationStore((state) => state.setPinned);
  const setLocked = useForumPostModerationStore((state) => state.setLocked);
  const setRemoved = useForumPostModerationStore((state) => state.setRemoved);
  const touchCommunity = useForumCommunityStore((state) => state.touchCommunity);

  const posts = getForumPostsByCommunity(community.id).map((post) => ({
    post,
    moderation: getPostModeration(entries, post.id),
  }));
  const pinnedCount = posts.filter(
    ({ moderation }) => moderation.pinned && !moderation.removed
  ).length;
  const removedCount = posts.filter(({ moderation }) => moderation.removed).length;
  const visiblePosts = posts.filter(({ moderation }) => {
    if (filter === 'pinned') return moderation.pinned && !moderation.removed;
    if (filter === 'removed') return moderation.removed;
    return true;
  });

  function handleFilterChange(values: readonly string[]) {
    const [value] = values;
    if (value === 'all' || value === 'pinned' || value === 'removed') {
      setFilter(value);
    }
  }

  function handlePinned(postId: string, pinned: boolean) {
    setPinned(postId, pinned);
    touchCommunity(community.id);
  }

  function handleLocked(postId: string, locked: boolean) {
    setLocked(postId, locked);
    touchCommunity(community.id);
  }

  function handleRemoved(postId: string, removed: boolean) {
    setRemoved(postId, removed);
    touchCommunity(community.id);
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2 className="m-0 text-base font-semibold text-foreground">社区内容</h2>
          <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
            置顶、锁定或移除帖子；被移除的帖子不会出现在社区主页。
          </p>
        </div>
        <ToggleGroup
          value={[filter]}
          onValueChange={handleFilterChange}
          variant="outline"
          spacing={1}
          aria-label="筛选社区帖子"
        >
          <ToggleGroupItem
            value="all"
            size="sm"
            className="rounded-full bg-background px-2.5 text-xs text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            全部 {posts.length}
          </ToggleGroupItem>
          <ToggleGroupItem
            value="pinned"
            size="sm"
            className="rounded-full bg-background px-2.5 text-xs text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            置顶 {pinnedCount}
          </ToggleGroupItem>
          <ToggleGroupItem
            value="removed"
            size="sm"
            className="rounded-full bg-background px-2.5 text-xs text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            已移除 {removedCount}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {!canModerate && (
        <p className="m-0 mt-4 rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
          社区已归档，内容暂时只读。请在设置中恢复社区后再操作。
        </p>
      )}

      {posts.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed px-4 py-12 text-center">
          <h3 className="m-0 text-base font-semibold text-foreground">还没有帖子</h3>
          <p className="m-0 mt-1 text-sm text-muted-foreground">
            成员发布帖子后，可以在这里置顶、锁定或移除。
          </p>
        </div>
      ) : visiblePosts.length === 0 ? (
        <p className="m-0 mt-8 text-center text-sm text-muted-foreground">没有符合筛选条件的帖子</p>
      ) : (
        <section
          aria-label="待管理帖子"
          className="mt-4 divide-y divide-border rounded-xl bg-card px-4 ring-1 ring-foreground/10"
        >
          {visiblePosts.map(({ post, moderation }) => (
            <article key={post.id} className="py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={forumPostPath(post.id)}
                      className="truncate text-sm font-semibold text-foreground underline-offset-[3px] hover:underline"
                    >
                      {post.title}
                    </Link>
                    {moderation.pinned && (
                      <span className="rounded-full bg-signal-soft px-2 py-0.5 text-[11px] font-medium text-signal-ink">
                        已置顶
                      </span>
                    )}
                    {moderation.locked && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                        已锁定
                      </span>
                    )}
                    {moderation.removed && (
                      <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
                        已移除
                      </span>
                    )}
                  </div>
                  <p className="m-0 mt-1 text-xs text-muted-foreground">
                    {post.publishedAt} · {post.authorUid}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1 sm:justify-end">
                  <Button
                    type="button"
                    variant={moderation.pinned ? 'secondary' : 'ghost'}
                    size="xs"
                    disabled={!canModerate || Boolean(moderation.removed)}
                    aria-label={moderation.pinned ? '取消置顶' : '置顶帖子'}
                    onClick={() => handlePinned(post.id, !moderation.pinned)}
                    className="rounded-full"
                  >
                    <Pin aria-hidden="true" />
                    {moderation.pinned ? '取消置顶' : '置顶'}
                  </Button>
                  <Button
                    type="button"
                    variant={moderation.locked ? 'secondary' : 'ghost'}
                    size="xs"
                    disabled={!canModerate || Boolean(moderation.removed)}
                    aria-label={moderation.locked ? '解锁帖子' : '锁定帖子'}
                    onClick={() => handleLocked(post.id, !moderation.locked)}
                    className="rounded-full"
                  >
                    <LockKeyhole aria-hidden="true" />
                    {moderation.locked ? '解锁' : '锁定'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={!canModerate}
                    aria-label={moderation.removed ? '恢复帖子' : '移除帖子'}
                    onClick={() => handleRemoved(post.id, !moderation.removed)}
                    className={
                      moderation.removed
                        ? 'rounded-full'
                        : 'rounded-full text-destructive hover:text-destructive'
                    }
                  >
                    {moderation.removed ? (
                      <RotateCcw aria-hidden="true" />
                    ) : (
                      <Trash2 aria-hidden="true" />
                    )}
                    {moderation.removed ? '恢复' : '移除'}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
