import { QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { appRoutes } from '@/app/routes/routes';
import { useSessionLifecycle } from '@/features/auth';
import { queryClient } from '@/lib/query-client';
import { applySignalTheme, useSignalThemeStore } from '@/lib/signal-theme';
import '@/styles/global.scss';

const root = document.getElementById('root');
if (!root) {
  throw new Error('找不到应用挂载节点 #root');
}

const router = createBrowserRouter(appRoutes);

applySignalTheme(useSignalThemeStore.getState().theme);

const AppRouter: React.FC = () => {
  useSessionLifecycle();
  return <RouterProvider router={router} />;
};

createRoot(root).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  </React.StrictMode>,
);
