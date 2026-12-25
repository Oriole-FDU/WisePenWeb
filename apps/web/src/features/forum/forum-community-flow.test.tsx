import { afterEach, beforeEach, describe, expect, it } from '@rstest/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SidebarProvider } from '@wisepen/base-components/components/sidebar';
import { createMemoryRouter, RouterProvider } from 'react-router';

import {
  defaultJoinedCommunities,
  forumCommunities,
  useForumCommunityStore,
} from './forum-community';
import { ForumCommunityFeedPage } from './forum-community-feed-page';
import { ForumCommunityManagePage } from './forum-community-manage-page';
import { ForumCommunityPage } from './forum-community-page';
import { ForumCreateCommunityPage } from './forum-create-community-page';
import { saveLocalPost } from './forum-feed';
import { useForumPostModerationStore } from './forum-moderation';
import { ForumMyCommunitiesPage } from './forum-my-communities-page';
import { ForumPostDetailPage } from './forum-post-detail-page';

function resetStores() {
  window.localStorage.clear();
  useForumCommunityStore.setState({
    communities: forumCommunities.map((community) => ({
      ...community,
      tags: [...community.tags],
      rules: community.rules.map((rule) => ({ ...rule })),
      moderatorUids: [...community.moderatorUids],
      memberUids: [...community.memberUids],
    })),
    joinedIds: [...defaultJoinedCommunities],
  });
  useForumPostModerationStore.setState({ entries: {} });
}

function installBrowserStubs() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: () => ({
      matches: false,
      media: '',
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
  window.HTMLElement.prototype.scrollIntoView = () => undefined;
}

function renderCommunityApp() {
  const router = createMemoryRouter(
    [
      { path: '/forum/communities', element: <ForumCommunityPage /> },
      { path: '/forum/communities/mine', element: <ForumMyCommunitiesPage /> },
      { path: '/forum/communities/new', element: <ForumCreateCommunityPage /> },
      { path: '/forum/communities/:communitySlug', element: <ForumCommunityFeedPage /> },
      { path: '/forum/posts/:postId', element: <ForumPostDetailPage /> },
      {
        path: '/forum/communities/:communitySlug/manage',
        element: <ForumCommunityManagePage />,
      },
    ],
    { initialEntries: ['/forum/communities'] },
  );
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <SidebarProvider>
        <RouterProvider router={router} />
      </SidebarProvider>
    </QueryClientProvider>,
  );
  return router;
}

async function chooseComboboxOption(
  input: HTMLElement,
  query: string,
  optionName: string,
) {
  fireEvent.mouseDown(input);
  fireEvent.focus(input);
  fireEvent.keyDown(input, { key: 'ArrowDown' });
  fireEvent.change(input, { target: { value: query } });
  await waitFor(() => {
    expect(screen.getByRole('option', { name: optionName })).toBeTruthy();
  });
  fireEvent.click(screen.getByRole('option', { name: optionName }));
}

beforeEach(() => {
  installBrowserStubs();
  resetStores();
});

afterEach(() => {
  window.localStorage.clear();
});

describe('社区创建与管理主流程', () => {
  it('可以从搜索无结果创建社区，并进入管理页处理内容与规则', async () => {
    const router = renderCommunityApp();
    expect(screen.getByRole('heading', { name: '发现社区' })).toBeTruthy();

    const searchInput = screen.getByLabelText('搜索社区');
    fireEvent.change(searchInput, { target: { value: '不存在的社区' } });
    await waitFor(() => {
      expect(router.state.location.search).toContain('q=');
      expect(screen.getByText('没有找到相关社区')).toBeTruthy();
    });

    const createLinks = screen.getAllByRole('link', { name: '创建社区' });
    fireEvent.click(createLinks[createLinks.length - 1]);
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/forum/communities/new');
    });

    const nameInput = screen.getByLabelText('社区名称');
    expect((nameInput as HTMLInputElement).value).toBe('不存在的社区');
    fireEvent.change(nameInput, { target: { value: '测试社区' } });
    fireEvent.click(screen.getByRole('button', { name: '创建社区' }));
    await waitFor(() => {
      expect(screen.getByText('请选择社区分类')).toBeTruthy();
      expect(screen.queryByText('简介需为 4–120 个字符')).toBeNull();
    });
    await chooseComboboxOption(
      screen.getByRole('combobox', { name: /^分类/ }),
      '前端',
      '前端开发',
    );
    fireEvent.change(screen.getByLabelText('简短简介'), {
      target: { value: '这是一个用于验证主流程的社区' },
    });

    const tagInput = screen.getByRole('combobox', { name: '搜索并选择标签' });
    await chooseComboboxOption(tagInput, '前端', '前端');
    expect(screen.getAllByText('前端').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: '创建社区' }));
    let createdId = '';
    await waitFor(() => {
      const created = useForumCommunityStore
        .getState()
        .communities.find((community) => community.name === '测试社区');
      expect(created).toBeTruthy();
      createdId = created?.id ?? '';
      expect(createdId).toMatch(/^c_[a-z0-9]{10}$/);
      expect(router.state.location.pathname).toBe(`/forum/communities/${createdId}`);
      expect(screen.getByRole('heading', { level: 1, name: '测试社区' })).toBeTruthy();
      expect(screen.getByRole('link', { name: '管理社区' })).toBeTruthy();
    });

    saveLocalPost({
      id: 'local-flow-post',
      title: '管理流程测试帖子',
      communityId: createdId,
      contentMarkdown: '用于验证内容管理操作',
      attachments: [],
      createdAt: new Date().toISOString(),
      authorUid: 'local-user',
    });

    fireEvent.click(screen.getByRole('link', { name: '管理社区' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        `/forum/communities/${createdId}/manage`,
      );
      expect(screen.getByRole('heading', { level: 1, name: '测试社区' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: '内容' }));
    await waitFor(() => {
      expect(screen.getByText('管理流程测试帖子')).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: '置顶帖子' }));
    await waitFor(() => {
      expect(
        useForumPostModerationStore.getState().entries['local-flow-post']?.pinned,
      ).toBe(true);
      expect(screen.getByRole('button', { name: '取消置顶' })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: '锁定帖子' }));
    await waitFor(() => {
      expect(
        useForumPostModerationStore.getState().entries['local-flow-post']?.locked,
      ).toBe(true);
    });
    await act(async () => {
      await router.navigate('/forum/posts/local-flow-post');
    });
    await waitFor(() => {
      expect(screen.getByText('帖子已锁定，暂时不能发表新评论。')).toBeTruthy();
      expect(screen.queryByLabelText('评论内容')).toBeNull();
    });
    await act(async () => {
      await router.navigate(`/forum/communities/${createdId}/manage?tab=content`);
    });
    await waitFor(() => {
      expect(screen.getByText('管理流程测试帖子')).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: '移除帖子' }));
    await waitFor(() => {
      expect(
        useForumPostModerationStore.getState().entries['local-flow-post']?.removed,
      ).toBe(true);
      expect(screen.getByRole('button', { name: '恢复帖子' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: '规则' }));
    fireEvent.click(screen.getByRole('button', { name: '新增规则' }));
    fireEvent.change(screen.getByLabelText('规则 1'), {
      target: { value: '保持讨论具体、友善' },
    });
    fireEvent.click(screen.getByRole('button', { name: '保存规则' }));
    await waitFor(() => {
      expect(
        useForumCommunityStore
          .getState()
          .communities.find((community) => community.id === createdId)?.rules,
      ).toEqual([{ id: expect.any(String), text: '保持讨论具体、友善' }]);
    });

    fireEvent.click(screen.getByRole('tab', { name: '设置' }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '危险操作' })).toBeTruthy();
      expect(
        (screen.getByRole('combobox', { name: /^分类/ }) as HTMLInputElement).value,
      ).toBe('前端开发');
    });

    await act(async () => {
      await router.navigate('/forum/communities/mine?tab=managed');
    });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '我的社区' })).toBeTruthy();
      expect(
        screen
          .getAllByRole('link', { name: '管理' })
          .some(
            (link) => link.getAttribute('href') === `/forum/communities/${createdId}/manage`,
          ),
      ).toBe(true);
    });
  });
});
