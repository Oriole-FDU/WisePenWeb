import { Button, buttonVariants } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@wisepen/base-components/components/native-select';
import { MediaGallery } from '@wisepen/media';
import { RichTextEditor } from '@wisepen/rich-text';
import { Check, FileText, Image as ImageIcon, Save, Send, Video } from 'lucide-react';
import * as React from 'react';
import { Link, useSearchParams } from 'react-router';

import { ForumColumn } from '../components/layout/forum-column';
import { ForumPageHeading } from '../components/layout/forum-page-heading';
import { formatAttachmentType, formatFileSize } from '../lib/forum-attachments';
import { FORUM_HOME_PATH, forumCommunityPath } from '../lib/forum-routes';
import { getForumCommunityById, useForumCommunities } from '../state/forum-community';
import { deletePostDraft, readPostDrafts, savePostDraft } from '../state/forum-drafts';
import { saveLocalPost } from '../state/forum-feed';
import { useForumViewerId } from '../state/forum-viewer';
import type { ForumCommunityId } from '../types/forum-community';
import type { LocalForumPost, PostAttachment, PostDraft } from '../types/forum-post';

interface FormErrors {
  title?: string;
  body?: string;
}

export const NewPostPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const communities = useForumCommunities();
  const viewerId = useForumViewerId();
  const activeCommunities = communities.filter((community) => community.status === 'active');
  const draftParam = searchParams.get('draft');
  const [initialDraft, setInitialDraft] = React.useState<PostDraft | null>(() =>
    draftParam ? (readPostDrafts().find((draft) => draft.id === draftParam) ?? null) : null
  );
  const [draftId, setDraftId] = React.useState<string | null>(initialDraft?.id ?? null);
  const [title, setTitle] = React.useState(initialDraft?.title ?? '');
  const [communityId, setCommunityId] = React.useState<ForumCommunityId>(
    initialDraft?.communityId ?? activeCommunities[0]?.id ?? 'frontend'
  );
  const [markdown, setMarkdown] = React.useState(initialDraft?.contentMarkdown ?? '');
  const [attachments, setAttachments] = React.useState<PostAttachment[]>(
    initialDraft?.attachments ?? []
  );
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [published, setPublished] = React.useState<LocalForumPost | null>(null);
  const [draftSaved, setDraftSaved] = React.useState(false);
  const canSaveDraft =
    title.trim().length > 0 || markdown.trim().length > 0 || attachments.length > 0;

  function clearFieldError(field: keyof FormErrors) {
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const nextErrors: FormErrors = {
      title:
        trimmedTitle.length < 5 || trimmedTitle.length > 80 ? '标题需为 5–80 个字符' : undefined,
      body: markdown.trim() ? undefined : '请输入正文',
    };
    setErrors(nextErrors);
    if (nextErrors.title || nextErrors.body) return;

    const post: LocalForumPost = {
      id: `local-${Date.now()}`,
      title: trimmedTitle,
      communityId,
      contentMarkdown: markdown,
      attachments: attachments.map(({ id, name, type, size, kind }) => ({
        id,
        name,
        type,
        size,
        kind,
      })),
      createdAt: new Date().toISOString(),
      authorUid: viewerId,
    };
    saveLocalPost(post);
    if (draftId) deletePostDraft(draftId);
    setDraftId(null);
    setInitialDraft(null);
    if (draftParam) setSearchParams({}, { replace: true, preventScrollReset: true });
    setPublished(post);
  }

  function handleSaveDraft() {
    if (!canSaveDraft) return;
    const nextDraftId = draftId ?? `draft-${Date.now()}`;
    savePostDraft({
      id: nextDraftId,
      title,
      communityId,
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
    setDraftId(nextDraftId);
    if (draftParam !== nextDraftId) {
      setSearchParams({ draft: nextDraftId }, { replace: true, preventScrollReset: true });
    }
    setDraftSaved(true);
  }

  if (published) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <ForumPageHeading
          id="new-post-published-title"
          title="帖子已发布"
          backFallback={FORUM_HOME_PATH}
          className="mx-4"
        />
        <div className="px-4 pb-10">
          <div className="rounded-lg border bg-neutral-50/60 p-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-semibold text-foreground">{published.title}</span>
              <span className="text-xs text-muted-foreground">
                ·{' '}
                {communities.find((community) => community.id === published.communityId)?.name ??
                  getForumCommunityById(published.communityId).name}
              </span>
            </div>
            <pre className="m-0 mt-3 overflow-x-auto rounded-md bg-neutral-950 p-3 text-xs leading-6 text-neutral-100">
              {published.contentMarkdown}
            </pre>
            {published.attachments.length > 0 && (
              <ul
                aria-label="已发布附件"
                className="m-0 mt-3 list-none divide-y divide-border border-t p-0"
              >
                {published.attachments.map((attachment) => (
                  <li
                    key={attachment.id}
                    className="flex items-center gap-2 py-2 text-xs text-muted-foreground"
                  >
                    {attachment.kind === 'image' ? (
                      <ImageIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    ) : attachment.kind === 'video' ? (
                      <Video aria-hidden="true" className="size-3.5 shrink-0" />
                    ) : (
                      <FileText aria-hidden="true" className="size-3.5 shrink-0" />
                    )}
                    <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                      {attachment.name}
                    </span>
                    <span className="shrink-0">
                      {formatAttachmentType(attachment)} · {formatFileSize(attachment.size)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              replace
              to={forumCommunityPath(
                communities.find((community) => community.id === published.communityId)?.slug ??
                  getForumCommunityById(published.communityId).slug
              )}
              className={buttonVariants({ size: 'sm' })}
            >
              进入社区
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setTitle('');
                setMarkdown('');
                setAttachments([]);
                setErrors({});
                setDraftId(null);
                setDraftSaved(false);
                setPublished(null);
              }}
            >
              继续发帖
            </Button>
          </div>
        </div>
      </ForumColumn>
    );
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
          <Field className="gap-2">
            <FieldLabel htmlFor="new-post-community">社区</FieldLabel>
            <NativeSelect
              id="new-post-community"
              value={communityId}
              className="w-44"
              onChange={(event) => {
                setCommunityId(event.target.value as ForumCommunityId);
                setDraftSaved(false);
              }}
            >
              {activeCommunities.map((community) => (
                <NativeSelectOption key={community.id} value={community.id}>
                  {community.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field className="gap-2" data-invalid={Boolean(errors.title)}>
            <FieldLabel htmlFor="new-post-title">标题</FieldLabel>
            <Input
              id="new-post-title"
              name="post-title"
              autoComplete="off"
              value={title}
              maxLength={80}
              placeholder="输入标题"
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
          <MediaGallery
            initialItems={initialDraft?.attachments ?? []}
            onChange={(nextItems) => {
              setAttachments(nextItems);
              setDraftSaved(false);
            }}
          />
          <Field className="gap-2" data-invalid={Boolean(errors.body)}>
            <FieldLabel htmlFor="new-post-body">正文</FieldLabel>
            <RichTextEditor
              id="new-post-body"
              ariaLabel="帖子正文"
              ariaDescribedBy={errors.body ? 'new-post-body-error' : undefined}
              initialMarkdown={initialDraft?.contentMarkdown ?? ''}
              onChange={(nextMarkdown) => {
                setMarkdown(nextMarkdown);
                setDraftSaved(false);
                clearFieldError('body');
              }}
            />
            <FieldError id="new-post-body-error">{errors.body}</FieldError>
          </Field>
        </FieldGroup>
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
            <Button type="submit">
              <Send aria-hidden="true" />
              发布帖子
            </Button>
          </div>
        </div>
      </form>
    </ForumColumn>
  );
};
