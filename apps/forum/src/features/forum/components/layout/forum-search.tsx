import { Button } from '@wisepen/base-components/components/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@wisepen/base-components/components/input-group';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@wisepen/base-components/components/popover';
import { Clock3, History, Search, Trash2, X } from 'lucide-react';
import * as React from 'react';
import { useNavigate } from 'react-router';

import { getForumCommunityCategory } from '../../lib/forum-community';
import { searchForumCommunities } from '../../lib/forum-community-search';
import { FORUM_COMMUNITIES_PATH, forumCommunityPath } from '../../lib/forum-routes';
import { useForumCommunities } from '../../state/forum-community';
import type { ForumCommunity } from '../../types/forum-community';
import { ForumCommunityAvatar } from '../community/forum-community-avatar';

const SEARCH_HISTORY_KEY = 'wisepen:forum:search-history';
const SEARCH_HISTORY_LIMIT = 8;

function readSearchHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, SEARCH_HISTORY_LIMIT);
  } catch {
    return [];
  }
}

function persistSearchHistory(history: string[]) {
  try {
    if (history.length === 0) {
      window.localStorage.removeItem(SEARCH_HISTORY_KEY);
      return;
    }
    window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch {
    // 本地存储不可用时，本次会话内仍保留搜索历史。
  }
}

export const ForumSearch: React.FC = () => {
  const navigate = useNavigate();
  const communities = useForumCommunities();
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState('');
  const [history, setHistory] = React.useState(readSearchHistory);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const query = value.trim();
  const suggestions = query ? searchForumCommunities(communities, query).slice(0, 5) : [];

  function rememberSearch(raw: string) {
    const query = raw.trim();
    if (!query) return;
    const normalized = query.toLowerCase();
    const next = [query, ...history.filter((item) => item.toLowerCase() !== normalized)].slice(
      0,
      SEARCH_HISTORY_LIMIT
    );
    setHistory(next);
    persistSearchHistory(next);
  }

  function submitSearch(raw: string) {
    const nextQuery = raw.trim();
    if (!nextQuery) return;
    rememberSearch(nextQuery);
    setOpen(false);
    const search = new URLSearchParams({ q: nextQuery }).toString();
    navigate(`${FORUM_COMMUNITIES_PATH}?${search}`);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitSearch(value);
  }

  function handleSelect(query: string) {
    setValue(query);
    submitSearch(query);
  }

  function handleSelectCommunity(community: ForumCommunity) {
    if (query) rememberSearch(query);
    setOpen(false);
    navigate(forumCommunityPath(community.slug));
  }

  function handleClear() {
    setHistory([]);
    persistSearchHistory([]);
  }

  return (
    <search className="pointer-events-none absolute right-36 left-32 flex justify-end md:left-4 md:right-4 md:justify-center">
      <form onSubmit={handleSubmit} className="pointer-events-auto w-full max-w-md">
        <Popover open={open} onOpenChange={(nextOpen) => setOpen(nextOpen)}>
          <PopoverTrigger
            render={<InputGroup className="h-9 w-full bg-muted/50" />}
            onClick={(event) => {
              event.preventBaseUIHandler();
              setOpen(true);
            }}
          >
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              ref={inputRef}
              type="search"
              name="q"
              placeholder="搜索社区"
              aria-label="搜索社区"
              autoComplete="off"
              className="[&::-webkit-search-cancel-button]:hidden [&::-ms-clear]:hidden"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onFocus={(event) => {
                if (event.target.matches(':focus-visible')) setOpen(true);
              }}
            />
            {value && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="清空搜索内容"
                  title="清空搜索内容"
                  className="text-muted-foreground hover:text-foreground"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    event.stopPropagation();
                    setValue('');
                    inputRef.current?.focus();
                  }}
                >
                  <X aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </PopoverTrigger>
          <PopoverContent
            align="center"
            sideOffset={8}
            initialFocus={false}
            className="w-(--anchor-width) gap-0 p-1.5"
          >
            {query ? (
              <>
                <PopoverHeader className="px-2 pt-1 pb-1.5">
                  <PopoverTitle className="text-xs font-medium text-muted-foreground">
                    社区建议
                  </PopoverTitle>
                </PopoverHeader>
                {suggestions.length > 0 ? (
                  <div className="max-h-72 overflow-y-auto">
                    {suggestions.map(({ community }) => (
                      <button
                        key={community.id}
                        type="button"
                        onClick={() => handleSelectCommunity(community)}
                        className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <ForumCommunityAvatar community={community} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {community.name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {getForumCommunityCategory(community.categoryId).name}
                          </span>
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                          {community.memberCount.toLocaleString('zh-CN')} 成员
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="m-0 px-2 py-4 text-center text-xs text-muted-foreground">
                    没有找到社区
                  </p>
                )}
                <div className="mt-1 border-t pt-1">
                  <button
                    type="button"
                    onClick={() => submitSearch(value)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <Search
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                    <span className="truncate">搜索「{query}」</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <PopoverHeader className="flex flex-row items-center justify-between px-2 pt-1 pb-1.5">
                  <PopoverTitle className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <History aria-hidden="true" className="size-3.5" />
                    搜索历史
                  </PopoverTitle>
                  {history.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={handleClear}
                      className="-mr-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Trash2 aria-hidden="true" className="size-3" />
                      清空
                    </Button>
                  )}
                </PopoverHeader>
                {history.length > 0 ? (
                  <div className="max-h-72 overflow-y-auto">
                    {history.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-foreground outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <Clock3
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                        <span className="truncate">{item}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="m-0 px-2 py-5 text-center text-xs text-muted-foreground">
                    暂无搜索历史
                  </p>
                )}
              </>
            )}
          </PopoverContent>
        </Popover>
      </form>
    </search>
  );
};
