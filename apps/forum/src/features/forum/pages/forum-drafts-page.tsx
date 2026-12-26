import { Button, buttonVariants } from '@wisepen/base-components/components/button';
import { FilePenLine, FileText, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router';

import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { forumDraftEditPath } from '../lib/forum-routes';
import { getForumCommunityById } from '../state/forum-community';
import {
  deletePostDraft,
  draftPreview,
  formatDraftTime,
  readPostDrafts,
} from '../state/forum-drafts';

const NEW_POST_PATH = '/forum/posts/new';

export const ForumDraftsPage: React.FC = () => {
  const [drafts, setDrafts] = React.useState(readPostDrafts);

  function handleDelete(draftId: string) {
    setDrafts(deletePostDraft(draftId));
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumPageHeading id="drafts-title" title="草稿箱" className="mx-4" />
      {drafts.length > 0 ? (
        <section aria-labelledby="drafts-title" className="divide-y divide-border">
          {drafts.map((draft) => {
            const preview = draftPreview(draft.contentMarkdown);
            const editPath = forumDraftEditPath(draft.id);
            return (
              <article
                key={draft.id}
                className="px-4 py-4 transition-colors hover:bg-neutral-50 focus-within:bg-neutral-50"
              >
                <Link
                  to={editPath}
                  className="group/draft block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                >
                  <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {getForumCommunityById(draft.communityId).name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time>更新于 {formatDraftTime(draft.updatedAt)}</time>
                  </div>
                  <h2 className="mt-2 mb-0 text-base leading-7 font-semibold text-foreground group-hover/draft:underline group-hover/draft:underline-offset-[3px]">
                    {draft.title.trim() || '无标题草稿'}
                  </h2>
                  {preview && (
                    <p className="mt-1.5 mb-0 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {preview}
                    </p>
                  )}
                </Link>
                <div className="mt-3 flex items-center justify-end gap-1">
                  <Link
                    to={editPath}
                    className={buttonVariants({
                      variant: 'ghost',
                      size: 'sm',
                      className: 'rounded-full text-muted-foreground',
                    })}
                  >
                    <FilePenLine aria-hidden="true" />
                    继续编辑
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(draft.id)}
                    className="rounded-full text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    删除
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="m-0 text-base font-semibold text-foreground">草稿箱是空的</h2>
            <p className="m-0 mt-1 text-sm text-muted-foreground">
              在发帖页点击保存草稿，未完成的内容会出现在这里。
            </p>
          </div>
          <Link to={NEW_POST_PATH} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            去发帖
          </Link>
        </div>
      )}
    </ForumColumn>
  );
};
