import { Button } from '@wisepen/base-components/components/button';
import { Field, FieldGroup, FieldLabel } from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@wisepen/base-components/components/native-select';
import { Check, Save, Send } from 'lucide-react';
import * as React from 'react';
import { useSearchParams } from 'react-router';

import { ForumBackButton } from './components/forum-back-button';
import { ForumColumn } from './components/forum-column';
import { PostEditor } from './components/post-editor';
import {
  deletePostDraft,
  FORUMS,
  type PostDraft,
  readPostDrafts,
  savePostDraft,
} from './forum-drafts';
import { FORUM_HOME_PATH } from './forum-routes';

const LOCAL_POSTS_KEY = 'wisepen:forum:local-posts';

interface LocalPostPayload {
  id: string;
  title: string;
  forum: string;
  contentMarkdown: string;
  createdAt: string;
}

function saveLocalPost(post: LocalPostPayload) {
  try {
    const raw = window.localStorage.getItem(LOCAL_POSTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const posts = Array.isArray(parsed) ? parsed : [];
    window.localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify([post, ...posts]));
  } catch {
    // 本地存储不可用时仍保留发布结果预览。
  }
}

export const NewPostPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const draftParam = searchParams.get('draft');
  const [initialDraft, setInitialDraft] = React.useState<PostDraft | null>(() =>
    draftParam ? (readPostDrafts().find((draft) => draft.id === draftParam) ?? null) : null,
  );
  const [draftId, setDraftId] = React.useState<string | null>(initialDraft?.id ?? null);
  const [title, setTitle] = React.useState(initialDraft?.title ?? '');
  const [forum, setForum] = React.useState(initialDraft?.forum ?? FORUMS[0]);
  const [markdown, setMarkdown] = React.useState(initialDraft?.contentMarkdown ?? '');
  const [published, setPublished] = React.useState<LocalPostPayload | null>(null);
  const [draftSaved, setDraftSaved] = React.useState(false);
  const canPublish = title.trim().length > 0 && markdown.trim().length > 0;
  const canSaveDraft = title.trim().length > 0 || markdown.trim().length > 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPublish) return;
    const post: LocalPostPayload = {
      id: `local-${Date.now()}`,
      title: title.trim(),
      forum,
      contentMarkdown: markdown,
      createdAt: new Date().toISOString(),
    };
    saveLocalPost(post);
    if (draftId) deletePostDraft(draftId);
    setDraftId(null);
    setInitialDraft(null);
    if (draftParam) setSearchParams({}, { replace: true });
    setPublished(post);
  }

  function handleSaveDraft() {
    if (!canSaveDraft) return;
    const nextDraftId = draftId ?? `draft-${Date.now()}`;
    savePostDraft({
      id: nextDraftId,
      title,
      forum,
      contentMarkdown: markdown,
      updatedAt: new Date().toISOString(),
    });
    setDraftId(nextDraftId);
    if (draftParam !== nextDraftId) setSearchParams({ draft: nextDraftId }, { replace: true });
    setDraftSaved(true);
  }

  if (published) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <div className="px-4 pb-10">
          <header className="border-b pb-5">
            <h1 className="m-0 flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
              <span className="flex size-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                <Check aria-hidden="true" className="size-4" />
              </span>
              帖子已发布
            </h1>
            <p className="m-0 mt-1.5 text-sm text-muted-foreground">
              正文已按 Markdown 格式保存，后续可由接口直接接收 contentMarkdown。
            </p>
          </header>
          <div className="mt-6 rounded-lg border bg-neutral-50/60 p-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-semibold text-foreground">{published.title}</span>
              <span className="text-xs text-muted-foreground">· {published.forum}</span>
            </div>
            <pre className="m-0 mt-3 overflow-x-auto rounded-md bg-neutral-950 p-3 text-xs leading-6 text-neutral-100">
              {published.contentMarkdown}
            </pre>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setTitle('');
                setMarkdown('');
                setDraftId(null);
                setDraftSaved(false);
                setPublished(null);
              }}
            >
              继续发帖
            </Button>
            <ForumBackButton to={FORUM_HOME_PATH} />
          </div>
        </div>
      </ForumColumn>
    );
  }

  return (
    <ForumColumn className="py-4 sm:py-6">
      <form onSubmit={handleSubmit} autoComplete="off" className="px-4 pb-6">
        <div className="pb-3">
          <ForumBackButton to={FORUM_HOME_PATH} />
        </div>
        <FieldGroup className="mt-6 gap-5">
          <Field className="gap-2">
            <FieldLabel htmlFor="new-post-forum">发布到</FieldLabel>
            <NativeSelect
              id="new-post-forum"
              value={forum}
              className="w-44"
              onChange={(event) => {
                setForum(event.target.value);
                setDraftSaved(false);
              }}
            >
              {FORUMS.map((item) => (
                <NativeSelectOption key={item} value={item}>
                  {item}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field className="gap-2">
            <FieldLabel htmlFor="new-post-title">标题</FieldLabel>
            <Input
              id="new-post-title"
              name="post-title"
              autoComplete="off"
              value={title}
              maxLength={120}
              placeholder="输入标题"
              className="h-11 text-base font-medium"
              onChange={(event) => {
                setTitle(event.target.value);
                setDraftSaved(false);
              }}
            />
          </Field>
          <Field className="gap-2">
            <FieldLabel htmlFor="new-post-body">正文</FieldLabel>
            <PostEditor
              initialMarkdown={initialDraft?.contentMarkdown ?? ''}
              onChange={(nextMarkdown) => {
                setMarkdown(nextMarkdown);
                setDraftSaved(false);
              }}
            />
          </Field>
        </FieldGroup>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {draftSaved && (
            <span role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Check aria-hidden="true" className="size-3.5" />
              草稿已保存
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Button type="button" variant="outline" disabled={!canSaveDraft} onClick={handleSaveDraft}>
              <Save aria-hidden="true" />
              保存草稿
            </Button>
            <Button type="submit" disabled={!canPublish}>
              <Send aria-hidden="true" />
              发布帖子
            </Button>
          </div>
        </div>
      </form>
    </ForumColumn>
  );
};
