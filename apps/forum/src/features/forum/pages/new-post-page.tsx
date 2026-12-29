import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import { Check, Save, Send } from 'lucide-react';
import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { postInput } from '../apis/forum-contract';
import { PostAttachments } from '../components/content/post-attachments';
import { PostEditor } from '../components/content/post-editor';
import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { FORUM_HOME_PATH } from '../lib/forum-routes';
import { deletePostDraft, readPostDrafts, savePostDraft } from '../state/forum-drafts';
import { useForumApi } from '../state/use-forum-api';
import type { PostAttachment, PostDraft } from '../types/forum-post';

interface FormErrors {
  title?: string;
  body?: string;
  publish?: string;
}

export const NewPostPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { api, enabled, resetPages } = useForumApi();
  const navigate = useNavigate();
  const draftParam = searchParams.get('draft');
  const [initialDraft] = React.useState<PostDraft | null>(() =>
    draftParam ? (readPostDrafts().find((draft) => draft.id === draftParam) ?? null) : null
  );
  const [draftId, setDraftId] = React.useState<string | null>(initialDraft?.id ?? null);
  const [title, setTitle] = React.useState(initialDraft?.title ?? '');
  const [markdown, setMarkdown] = React.useState(initialDraft?.contentMarkdown ?? '');
  const [attachments, setAttachments] = React.useState<PostAttachment[]>(
    initialDraft?.attachments ?? []
  );
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [publishing, setPublishing] = React.useState(false);
  const titleLength = Array.from(title.trim()).length;
  const [draftSaved, setDraftSaved] = React.useState(false);
  const canSaveDraft =
    title.trim().length > 0 || markdown.trim().length > 0 || attachments.length > 0;

  function clearFieldError(field: keyof FormErrors) {
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || publishing) return;
    const input = postInput.safeParse({
      title,
      contentMarkdown: markdown,
      clientRequestId: crypto.randomUUID(),
    });
    if (!input.success) {
      const issues = input.error.issues;
      setErrors({
        title: issues.find((issue) => issue.path[0] === 'title')?.message,
        body: issues.find((issue) => issue.path[0] === 'contentMarkdown')?.message,
      });
      return;
    }
    setPublishing(true);
    try {
      api.publish(input.data);
      if (attachments.length) persistDraft();
      else if (draftId) deletePostDraft(draftId);
      void resetPages();
      void navigate(FORUM_HOME_PATH, { replace: true });
    } catch {
      setPublishing(false);
      setErrors({ publish: '发布失败，内容已保留。请检查浏览器存储后重试。' });
    }
  }

  function persistDraft() {
    const nextDraftId = draftId ?? `draft-${Date.now()}`;
    savePostDraft({
      id: nextDraftId,
      title,
      communityId: initialDraft?.communityId ?? 'campus',
      contentMarkdown: markdown,
      attachments: attachments.map(({ id, name, type, size, kind }) => ({
        id,
        name,
        type,
        size,
        kind,
      })),
      updatedAt: new Date().toISOString(),
    });
    return nextDraftId;
  }

  function handleSaveDraft() {
    if (!canSaveDraft) return;
    const nextDraftId = persistDraft();
    setDraftId(nextDraftId);
    if (draftParam !== nextDraftId) {
      setSearchParams({ draft: nextDraftId }, { replace: true, preventScrollReset: true });
    }
    setDraftSaved(true);
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <ForumPageHeading
        id="new-post-page-title"
        title="发帖"
        backFallback={FORUM_HOME_PATH}
        className="mx-4"
      />
      <form onSubmit={handleSubmit} autoComplete="off" className="px-4 pb-6">
        <FieldGroup className="gap-5">
          <Field className="gap-2" data-invalid={Boolean(errors.title)}>
            <div className="flex justify-between gap-2">
              <FieldLabel htmlFor="new-post-title">标题</FieldLabel>
              <span className="text-xs text-muted-foreground tabular-nums">{titleLength} / 80</span>
            </div>
            <Input
              id="new-post-title"
              name="post-title"
              autoComplete="off"
              value={title}
              placeholder="输入标题（5–80 个字符）"
              className="h-11 text-base font-medium"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'new-post-title-error' : undefined}
              onChange={(event) => {
                setTitle(event.target.value);
                setDraftSaved(false);
                clearFieldError('title');
              }}
            />
            <FieldError id="new-post-title-error">{errors.title}</FieldError>
          </Field>
          <Field className="gap-2" data-invalid={Boolean(errors.body)}>
            <FieldLabel htmlFor="new-post-body">正文</FieldLabel>
            <PostEditor
              initialMarkdown={initialDraft?.contentMarkdown ?? ''}
              invalid={Boolean(errors.body)}
              onChange={(nextMarkdown) => {
                setMarkdown(nextMarkdown);
                setDraftSaved(false);
                clearFieldError('body');
              }}
            />
            <details
              className="text-sm text-muted-foreground"
              open={Boolean(initialDraft?.attachments.length)}
            >
              <summary className="w-fit cursor-pointer rounded-md hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                草稿附件
              </summary>
              <p className="my-2">
                附件仅保存在草稿中。发布时只提交标题和正文，带附件的草稿会保留。
              </p>
              <PostAttachments
                initialAttachments={initialDraft?.attachments ?? []}
                onChange={(nextAttachments) => {
                  setAttachments(nextAttachments);
                  setDraftSaved(false);
                }}
              />
            </details>
            <FieldError id="new-post-body-error">{errors.body}</FieldError>
          </Field>
        </FieldGroup>
        <FieldError>{errors.publish}</FieldError>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {draftSaved && (
            <output className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Check aria-hidden="true" className="size-3.5" />
              草稿已保存
            </output>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!canSaveDraft}
              onClick={handleSaveDraft}
            >
              <Save aria-hidden="true" />
              保存草稿
            </Button>
            <Button type="submit" disabled={!enabled || publishing}>
              <Send aria-hidden="true" />
              发布帖子
            </Button>
          </div>
        </div>
      </form>
    </ForumColumn>
  );
};
