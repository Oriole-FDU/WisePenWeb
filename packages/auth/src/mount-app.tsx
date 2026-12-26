import { QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { queryClient } from './session/query-client';
import { useSessionLifecycle } from './session/use-session-lifecycle';

interface AppRouterProps {
  router: ReturnType<typeof createBrowserRouter>;
}

const AppRouter: React.FC<AppRouterProps> = ({ router }) => {
  useSessionLifecycle();
  return <RouterProvider router={router} />;
};

export function mountApp(routes: RouteObject[]) {
  const root = document.getElementById('root');
  if (!root) {
    throw new Error('找不到应用挂载节点 #root');
  }

  const router = createBrowserRouter(routes);
  createRoot(root).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <AppRouter router={router} />
      </QueryClientProvider>
    </React.StrictMode>,
  );
}
