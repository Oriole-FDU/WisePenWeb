import { useInfiniteQuery } from '@tanstack/react-query';
import { Button, buttonVariants } from '@wisepen/base-components/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wisepen/base-components/components/dialog';
import { PenLine, RotateCcw } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { CampusPost } from '../components/content/campus-post';
import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { forumPostPath } from '../lib/forum-routes';
import { useForumApi } from '../state/use-forum-api';

export const ForumPage: React.FC = () => {
  const { api, key, enabled, resetPages } = useForumApi();
  const [confirm, setConfirm] = React.useState(false);
  const [notice, setNotice] = React.useState('');
  const feed = useInfiniteQuery({
    queryKey: [...key, 'feed'],
    enabled,
    retry: false,
    queryFn: ({ pageParam }) => api.feed(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  const posts = feed.data?.pages.flatMap((page) => page.items) ?? [];
  function reset() {
    try {
      api.reset();
      void resetPages();
      setNotice('演示数据已重置。');
    } catch {
      setNotice('未能重置，请检查浏览器存储权限。');
    }
    setConfirm(false);
  }
  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumPageHeading
        className="mx-4"
        title="校园论坛"
        actions={
          <Link to={forumPostPath('new')} className={buttonVariants({ size: 'sm' })}>
            <PenLine aria-hidden="true" />
            发帖
          </Link>
        }
      />
      <div className="mx-4 mb-4 flex items-center justify-between border-b pb-2 text-sm text-muted-foreground">
        <span>最新发布</span>
        <Button size="sm" variant="ghost" disabled={!enabled} onClick={() => setConfirm(true)}>
          <RotateCcw aria-hidden="true" />
          重置演示数据
        </Button>
      </div>
      {notice && (
        <output className="mx-4 mb-4 block text-sm text-muted-foreground">{notice}</output>
      )}
      <section aria-label="校园帖子" className="divide-y divide-border">
        {posts.map((post) => (
          <CampusPost key={post.id} post={post} />
        ))}
      </section>
      <div className="flex flex-col items-center gap-2 py-6 text-sm text-muted-foreground">
        {feed.isError ? (
          <>
            <p role="alert">帖子加载失败，请重试或重置演示数据。</p>
            <Button variant="outline" onClick={() => void feed.refetch()}>
              重试
            </Button>
          </>
        ) : feed.isPending ? (
          '正在加载帖子…'
        ) : feed.hasNextPage ? (
          <Button
            variant="outline"
            disabled={feed.isFetching}
            onClick={() => void feed.fetchNextPage()}
          >
            加载更多帖子
          </Button>
        ) : posts.length ? (
          '已显示全部帖子'
        ) : (
          '暂时没有帖子'
        )}
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重置演示数据？</DialogTitle>
            <DialogDescription>
              将删除当前账号在此浏览器发布的演示帖子、评论和回复，恢复初始样例。草稿和旧版帖子不受影响。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={reset}>
              确认重置
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ForumColumn>
  );
};
