import { mountApp } from '@wisepen/auth';

import { appRoutes } from '@/app/routes/routes';
import { applySignalTheme, useSignalThemeStore } from '@/lib/signal-theme';
import '@/styles/global.scss';

applySignalTheme(useSignalThemeStore.getState().theme);
mountApp(appRoutes);
