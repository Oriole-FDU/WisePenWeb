import { mountApp } from '@wisepen/auth';

import { appRoutes } from '@/app/routes/routes';
import { applyInitialTheme } from '@/lib/appearance-preferences';
import '@/styles/global.scss';

applyInitialTheme();
mountApp(appRoutes);
