import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  useComboboxAnchor,
} from '@wisepen/base-components/components/combobox';
import {
  Field,
  FieldError,
  FieldLabel,
} from '@wisepen/base-components/components/field';
import * as React from 'react';

import {
  type ForumCommunityCategory,
  type ForumCommunityCategoryId,
  findForumCommunityCategory,
  forumCommunityCategories,
  forumCommunityTagSuggestions,
  normalizeForumCommunityTags,
  searchForumCommunityCategories,
} from '../forum-community';

// TODO: 分类改为大量分类标签直接点选，并接入真实分类数据源。
const categoryGroups = Array.from(
  forumCommunityCategories.reduce((groups, category) => {
    const existing = groups.get(category.group);
    if (existing) existing.push(category);
    else groups.set(category.group, [category]);
    return groups;
  }, new Map<string, ForumCommunityCategory[]>()),
).map(([label, items]) => ({ label, items }));

interface ForumTodoBadgeProps {
  children?: React.ReactNode;
}

export const ForumTodoBadge: React.FC<ForumTodoBadgeProps> = ({ children }) => {
  return (
    <span className="inline-block rounded-sm bg-muted px-1.5 py-0.5 text-[11px] leading-4 font-medium text-muted-foreground">
      TODO{children ? ': ' : null}
      {children}
    </span>
  );
};

interface ForumCommunityCategoryFieldProps {
  disabled?: boolean;
  error?: string;
  value: ForumCommunityCategoryId;
  onChange: (value: ForumCommunityCategoryId) => void;
}

export const ForumCommunityCategoryField: React.FC<ForumCommunityCategoryFieldProps> = ({
  disabled = false,
  error,
  value,
  onChange,
}) => {
  const inputId = React.useId();
  const selectedCategory = findForumCommunityCategory(value);
  const [inputValue, setInputValue] = React.useState(selectedCategory?.name ?? '');
  const filteredIds = new Set(searchForumCommunityCategories(inputValue).map((item) => item.id));
  const visibleGroups = categoryGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((category) => filteredIds.has(category.id)),
    }))
    .filter((group) => group.items.length > 0);

  function handleValueChange(nextCategory: ForumCommunityCategory | null) {
    onChange(nextCategory?.id ?? '');
    setInputValue(nextCategory?.name ?? '');
  }

  function handleInputValueChange(nextValue: string) {
    setInputValue(nextValue);
    if (selectedCategory && nextValue !== selectedCategory.name) {
      onChange('');
    }
  }

  return (
    <Field className="gap-2" data-invalid={Boolean(error)}>
      <FieldLabel
        htmlFor={inputId}
        className="flex w-full flex-wrap items-center gap-1.5"
      >
        <span>分类</span>
        <ForumTodoBadge>
          改为大量分类标签直接点选；当前先使用演示下拉。
        </ForumTodoBadge>
      </FieldLabel>
      <Combobox<ForumCommunityCategory, false>
        items={forumCommunityCategories}
        value={selectedCategory ?? null}
        inputValue={inputValue}
        itemToStringLabel={(category) => category.name}
        itemToStringValue={(category) => category.id}
        isItemEqualToValue={(left, right) => left.id === right.id}
        onInputValueChange={handleInputValueChange}
        onValueChange={handleValueChange}
      >
        <ComboboxInput
          id={inputId}
          disabled={disabled}
          placeholder="搜索并选择分类"
          showClear={Boolean(selectedCategory) && !disabled}
          showTrigger={!disabled}
          aria-invalid={Boolean(error)}
          className="h-9 w-full"
        />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxEmpty>没有找到匹配的分类</ComboboxEmpty>
            {visibleGroups.map((group) => (
              <ComboboxGroup key={group.label}>
                <ComboboxLabel>{group.label}</ComboboxLabel>
                {group.items.map((category) => (
                  <ComboboxItem key={category.id} value={category}>
                    {category.name}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError>{error}</FieldError>
    </Field>
  );
};

interface ForumCommunityTagEditorProps {
  disabled?: boolean;
  tags: readonly string[];
  onChange: (tags: string[]) => void;
  error?: string;
}

export const ForumCommunityTagEditor: React.FC<ForumCommunityTagEditorProps> = ({
  disabled = false,
  tags,
  onChange,
  error,
}) => {
  const inputId = React.useId();
  const anchor = useComboboxAnchor();
  const [query, setQuery] = React.useState('');
  // TODO: 标签改为大量标签直接点选，并接入真实标签数据源。
  const normalizedQuery = query.trim().toLowerCase();
  const filteredTags = normalizedQuery
    ? forumCommunityTagSuggestions.filter((tag) =>
        tag.toLowerCase().includes(normalizedQuery),
      )
    : forumCommunityTagSuggestions;

  return (
    <Field className="gap-2" data-invalid={Boolean(error)}>
      <FieldLabel
        htmlFor={inputId}
        className="flex w-full flex-wrap items-center gap-1.5"
      >
        <span>标签</span>
        <ForumTodoBadge>
          改为大量标签直接点选；当前先使用演示搜索选择。
        </ForumTodoBadge>
      </FieldLabel>
      <Combobox<string, true>
        multiple
        items={forumCommunityTagSuggestions}
        filteredItems={filteredTags}
        filter={null}
        value={[...tags]}
        onInputValueChange={setQuery}
        onValueChange={(nextTags) => {
          onChange(normalizeForumCommunityTags(nextTags).slice(0, 4));
        }}
      >
        <ComboboxChips
          ref={anchor}
          className="w-full"
          aria-invalid={Boolean(error)}
        >
          {tags.map((tag) => (
            <ComboboxChip key={tag}>{tag}</ComboboxChip>
          ))}
          <ComboboxChipsInput
            id={inputId}
            disabled={disabled || tags.length >= 4}
            aria-label="搜索并选择标签"
            placeholder={
              tags.length === 0
                ? '搜索并选择标签'
                : tags.length >= 4
                  ? '最多选择 4 个标签'
                  : '继续搜索标签'
            }
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxList>
            <ComboboxEmpty>没有找到匹配的标签</ComboboxEmpty>
            {filteredTags.map((tag) => (
              <ComboboxItem key={tag} value={tag}>
                {tag}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError>{error}</FieldError>
    </Field>
  );
};
