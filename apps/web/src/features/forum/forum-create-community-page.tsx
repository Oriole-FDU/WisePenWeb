import { Button } from '@wisepen/base-components/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import { Textarea } from '@wisepen/base-components/components/textarea';
import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { ForumColumn } from './components/forum-column';
import { ForumCommunityAvatar } from './components/forum-community-avatar';
import {
  ForumCommunityCategoryField,
  ForumCommunityTagEditor,
  ForumTodoBadge,
} from './components/forum-community-form-fields';
import { ForumPageHeading } from './components/forum-page-heading';
import {
  type ForumCommunityCategoryId,
  type ForumCommunityDraft,
  type ForumCommunityFieldErrors,
  getForumCommunityCategory,
  useForumCommunityStore,
  validateForumCommunityDraft,
} from './forum-community';
import { FORUM_COMMUNITIES_PATH, forumCommunityPath } from './forum-routes';
import { useForumViewerId } from './forum-viewer';

export const ForumCreateCommunityPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const viewerId = useForumViewerId();
  const createCommunity = useForumCommunityStore((state) => state.createCommunity);
  const initialName = searchParams.get('name')?.trim() ?? '';
  const [name, setName] = React.useState(initialName);
  const [categoryId, setCategoryId] = React.useState<ForumCommunityCategoryId>('');
  const [description, setDescription] = React.useState('');
  const [tags, setTags] = React.useState<string[]>([]);
  const [errors, setErrors] = React.useState<ForumCommunityFieldErrors>({});

  const draft: ForumCommunityDraft = {
    name,
    description,
    categoryId,
    tags,
  };
  const previewName = name.trim() || '你的社区';
  const previewId = 'community-preview';

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateForumCommunityDraft(draft);
    const firstInvalidField = (
      ['name', 'categoryId', 'description', 'tags'] as const
    ).find((field) => validationErrors[field]);
    if (firstInvalidField) {
      setErrors({ [firstInvalidField]: validationErrors[firstInvalidField] });
      return;
    }
    setErrors({});

    const result = createCommunity(draft, viewerId);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    navigate(forumCommunityPath(result.community.id), { replace: true });
  }

  return (
    <ForumColumn width="wide" className="py-4 sm:py-6">
      <div className="px-4">
        <ForumPageHeading
          id="create-community-title"
          title="创建社区"
          backFallback={FORUM_COMMUNITIES_PATH}
        />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <form onSubmit={handleSubmit} autoComplete="off" className="min-w-0">
            <FieldGroup className="gap-5">
              <Field className="gap-2" data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="create-community-name">社区名称</FieldLabel>
                <Input
                  id="create-community-name"
                  value={name}
                  maxLength={24}
                  placeholder="例如：前端实践"
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((current) => ({ ...current, name: undefined }));
                  }}
                />
                <FieldError>{errors.name}</FieldError>
              </Field>

              <ForumCommunityCategoryField
                value={categoryId}
                error={errors.categoryId}
                onChange={(nextCategoryId) => {
                  setCategoryId(nextCategoryId);
                  setErrors((current) => ({ ...current, categoryId: undefined }));
                }}
              />

              <Field className="gap-2" data-invalid={Boolean(errors.description)}>
                <div className="flex items-center justify-between gap-3">
                  <FieldLabel htmlFor="create-community-description">简短简介</FieldLabel>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {description.length}/120
                  </span>
                </div>
                <Textarea
                  id="create-community-description"
                  value={description}
                  maxLength={120}
                  placeholder="用一两句话说明这个社区会讨论什么"
                  className="min-h-24 resize-none"
                  aria-invalid={Boolean(errors.description)}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    setErrors((current) => ({ ...current, description: undefined }));
                  }}
                />
                <FieldError>{errors.description}</FieldError>
              </Field>

              <ForumCommunityTagEditor
                tags={tags}
                error={errors.tags}
                onChange={(nextTags) => {
                  setTags(nextTags);
                  setErrors((current) => ({ ...current, tags: undefined }));
                }}
              />

              {/* TODO: 使用“+ 列表”维护社区规则，创建时一并保存。 */}
              <Field className="gap-2">
                <FieldLabel className="flex w-full flex-wrap items-center gap-1.5">
                  <span>社区规则</span>
                  <ForumTodoBadge>
                    用“+ 添加规则”列表维护多条规则，创建时一并保存。
                  </ForumTodoBadge>
                </FieldLabel>
              </Field>

              {/* TODO: 头像支持预设和上传能力。 */}
              <Field className="gap-2">
                <FieldLabel className="flex w-full flex-wrap items-center gap-1.5">
                  <span>头像</span>
                  <ForumTodoBadge>
                    支持头像预设与上传能力；当前仅使用名称首字。
                  </ForumTodoBadge>
                </FieldLabel>
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-3">
                  <ForumCommunityAvatar
                    community={{ id: previewId, name: previewName }}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="m-0 text-sm font-medium text-foreground">使用名称首字</p>
                  </div>
                </div>
              </Field>
            </FieldGroup>

            <div className="mt-6 flex items-center justify-end gap-2">
              <Button type="submit">创建社区</Button>
            </div>
          </form>

          <aside aria-labelledby="community-preview-title" className="lg:sticky lg:top-20">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="community-preview-title"
                className="m-0 text-sm font-semibold text-foreground"
              >
                社区卡片预览
              </h2>
              <ForumTodoBadge>
                完善头像、标签和状态切换时的卡片动效。
              </ForumTodoBadge>
            </div>
            {/* TODO: 为社区卡片预览增加头像、标签与状态切换动效。 */}
            <article className="mt-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <div className="flex items-start gap-3">
                <ForumCommunityAvatar
                  community={{ id: previewId, name: previewName }}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 truncate text-base font-semibold text-foreground">
                    {previewName}
                  </h3>
                </div>
              </div>
              <p className="m-0 mt-3 text-sm leading-6 text-muted-foreground">
                {description.trim() || '在这里写一句社区简介，让大家知道这里讨论什么。'}
              </p>
              {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3 text-xs text-muted-foreground">
                <span>
                  {categoryId ? getForumCommunityCategory(categoryId).name : '未选择分类'} · 1 成员
                </span>
                <span className="rounded-full bg-muted px-2 py-1">公开社区</span>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </ForumColumn>
  );
};
