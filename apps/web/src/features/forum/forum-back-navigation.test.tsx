import { afterEach, beforeEach, describe, expect, it } from '@rstest/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SidebarProvider } from '@wisepen/base-components/components/sidebar';
import { createMemoryRouter, type RouteObject, RouterProvider } from 'react-router';

import { ForumBackButton } from './components/forum-back-button';
import {
  defaultJoinedCommunities,
  forumCommunities,
  useForumCommunityStore,
} from './forum-community';
import { ForumCommunityFeedPage } from './forum-community-feed-page';
import { ForumCreateCommunityPage } from './forum-create-community-page';
import { ForumMyCommunitiesPage } from './forum-my-communities-page';
import { ForumPostDetailPage } from './forum-post-detail-page';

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

function renderRoutes(routes: RouteObject[], initialEntries: string[]) {
  const router = createMemoryRouter(routes, { initialEntries });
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

function resetCommunities() {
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
}

async function chooseCategory(input: HTMLElement) {
  fireEvent.mouseDown(input);
  fireEvent.focus(input);
  fireEvent.keyDown(input, { key: 'ArrowDown' });
  fireEvent.change(input, { target: { value: '前端' } });
  await waitFor(() => {
    expect(screen.getByRole('option', { name: '前端开发' })).toBeTruthy();
  });
  fireEvent.click(screen.getByRole('option', { name: '前端开发' }));
}

beforeEach(() => {
  installBrowserStubs();
  resetCommunities();
  window.localStorage.clear();
  window.history.replaceState(null, '');
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.history.replaceState(null, '');
});

describe('返回导航', () => {
  it('有应用内来源时沿历史返回原始地址和查询参数', async () => {
    const router = renderRoutes(
      [
        { path: '/source', element: <div>来源页面</div> },
        {
          path: '/detail',
          element: <ForumBackButton fallbackTo="/fallback" />,
        },
        { path: '/fallback', element: <div>回退页面</div> },
      ],
      ['/source?tab=managed'],
    );

    await act(async () => {
      await router.navigate('/detail');
    });
    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/source');
      expect(router.state.location.search).toBe('?tab=managed');
    });
    expect(router.state.historyAction).toBe('POP');
  });

  it('直达页面没有应用内历史时替换到业务父级', async () => {
    const router = renderRoutes(
      [
        {
          path: '/detail',
          element: <ForumBackButton fallbackTo="/fallback" />,
        },
        { path: '/fallback', element: <div>回退页面</div> },
      ],
      ['/detail'],
    );

    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/fallback');
    });
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('替换首条记录后即使 key 已变化，也不会返回站外', async () => {
    const router = renderRoutes(
      [
        {
          path: '/detail',
          element: <ForumBackButton fallbackTo="/fallback" />,
        },
        { path: '/fallback', element: <div>回退页面</div> },
      ],
      ['/detail?draft=old'],
    );

    await act(async () => {
      await router.navigate('/detail?draft=new', { replace: true });
    });
    expect(router.state.location.key).not.toBe('default');
    window.history.replaceState({ idx: 0 }, '');

    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/fallback');
    });
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('社区管理页签切换不进入返回栈', async () => {
    const router = renderRoutes(
      [
        { path: '/forum', element: <div>论坛来源</div> },
        { path: '/forum/communities', element: <div>社区列表回退</div> },
        { path: '/forum/communities/mine', element: <ForumMyCommunitiesPage /> },
      ],
      ['/forum'],
    );

    await act(async () => {
      await router.navigate('/forum/communities/mine');
    });
    fireEvent.click(screen.getByRole('tab', { name: '我管理的' }));
    await waitFor(() => {
      expect(router.state.location.search).toBe('?tab=managed');
    });

    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/forum');
    });
  });

  it('从管理页进入帖子后返回原管理页签和查询参数', async () => {
    const router = renderRoutes(
      [
        { path: '/forum/communities/frontend/manage', element: <div>管理来源</div> },
        { path: '/forum/communities/:communitySlug', element: <ForumCommunityFeedPage /> },
        { path: '/forum/posts/:postId', element: <ForumPostDetailPage /> },
      ],
      ['/forum/communities/frontend/manage?tab=content'],
    );

    await act(async () => {
      await router.navigate('/forum/posts/feed-component-boundaries');
    });
    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/forum/communities/frontend/manage');
      expect(router.state.location.search).toBe('?tab=content');
    });
  });

  it('直达帖子时回退到所属社区', async () => {
    const router = renderRoutes(
      [
        { path: '/forum/communities/:communitySlug', element: <ForumCommunityFeedPage /> },
        { path: '/forum/posts/:postId', element: <ForumPostDetailPage /> },
      ],
      ['/forum/posts/feed-component-boundaries'],
    );

    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/forum/communities/frontend');
    });
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('创建社区成功后，返回跳过已完成的创建表单', async () => {
    const router = renderRoutes(
      [
        { path: '/forum/communities', element: <div>社区列表来源</div> },
        { path: '/forum/communities/new', element: <ForumCreateCommunityPage /> },
        { path: '/forum/communities/:communitySlug', element: <ForumCommunityFeedPage /> },
      ],
      ['/forum/communities?q=前端'],
    );

    await act(async () => {
      await router.navigate('/forum/communities/new?name=测试社区');
    });
    await chooseCategory(screen.getByRole('combobox', { name: /^分类/ }));
    fireEvent.change(screen.getByLabelText('简短简介'), {
      target: { value: '用于验证返回导航的社区' },
    });
    fireEvent.click(screen.getByRole('button', { name: '创建社区' }));

    let createdId = '';
    await waitFor(() => {
      const created = useForumCommunityStore
        .getState()
        .communities.find((community) => community.name === '测试社区');
      expect(created).toBeTruthy();
      createdId = created?.id ?? '';
      expect(router.state.location.pathname).toBe(`/forum/communities/${createdId}`);
    });
    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/forum/communities');
      expect(router.state.location.search).toBe('?q=前端');
    });
  });
});
