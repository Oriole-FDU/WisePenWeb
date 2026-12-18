import { createContext, useContext } from 'react';

import type { ApiError } from '@/apis/request';

import type { CurrentUser, LoginRequest } from '../apis/session-api';

export type SignOutStatus = { status: 'idle' | 'pending' } | { status: 'error'; error: ApiError };
export type AnonymousReason = 'initial' | 'logout' | 'expired';

export type SessionState =
  | { status: 'checking' }
  | { status: 'anonymous'; reason: AnonymousReason }
  | { status: 'authenticated'; user: CurrentUser; signOut: SignOutStatus }
  | { status: 'error'; error: ApiError; afterLogin: boolean };

type SessionContextValue = {
  session: SessionState;
  signIn: (credentials: LoginRequest) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => Promise<void> | undefined;
};

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession 必须在 SessionProvider 内使用。');
  return context;
}
