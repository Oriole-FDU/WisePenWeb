import { isCancelledError } from '@tanstack/react-query';
import { create } from 'zustand';

import { ApiError } from '@/apis/request';
import { queryClient } from '@/lib/query-client';

import { type LoginRequest, login, logout } from '../apis/session-api';
import { currentUserFilter, currentUserQuery } from './current-user-query';

type SessionSignal = 'login' | 'logout' | 'expired';
type SignOutFailure =
  | { result: 'refused' }
  | { result: 'unconfirmed'; userId?: string }
  | { result: 'still-signed-in'; userId: string };
type SignOutStatus = { status: 'idle' | 'pending' } | ({ status: 'error'; error: ApiError } & SignOutFailure);
type IdentityRecovery = { status: 'checking' } | { status: 'error'; error: ApiError };
type Arrival = 'regular' | 'resume' | 'home';
type EndedSession = { kind: 'logout' } | { kind: 'expired'; userId: string; canResume: boolean };
type PreviousIdentity = { kind: 'confirmed'; userId: string; arrival: Arrival } | EndedSession;

export interface AuthenticatedSession {
  status: 'authenticated';
  userId: string;
  arrival: Arrival;
  recovery?: IdentityRecovery;
}

export type SessionAccess =
  | { status: 'checking' }
  | { status: 'anonymous'; reason: 'initial' | 'logout' }
  | { status: 'anonymous'; reason: 'expired'; resumeUserId?: string }
  | AuthenticatedSession
  | { status: 'restricted'; error: ApiError }
  | { status: 'login-unconfirmed'; error: ApiError }
  | { status: 'error'; error: ApiError };

type IdentityCheck = 'ordinary' | 'after-login' | SessionSignal;

interface SessionStore {
  access: SessionAccess;
  signingIn: boolean;
  signOutStatus: SignOutStatus;
  setActive: (active: boolean) => void;
  setFrozen: (frozen: boolean) => void;
  setBroadcast: (broadcast?: (signal: SessionSignal) => void) => void;
  receiveSignal: (signal: SessionSignal) => void;
  becameVisible: () => void;
  completeArrival: (session: AuthenticatedSession) => void;
  retryIdentity: () => Promise<void>;
  signIn: (credentials: LoginRequest) => Promise<void>;
  signOut: () => Promise<void>;
}

const idleSignOut = { status: 'idle' } as const;

function canUseSession({ access, signOutStatus }: SessionStore) {
  return access.status === 'authenticated' && access.arrival === 'regular' &&
    !access.recovery && signOutStatus.status !== 'pending';
}

export function canSignOut(state: SessionStore) {
  const { access, signOutStatus } = state;
  if (signOutStatus.status === 'pending') return false;
  if (access.status === 'restricted') {
    return signOutStatus.status === 'idle' || (signOutStatus.status === 'error' && signOutStatus.result === 'refused');
  }
  if (access.status !== 'authenticated' || !canUseSession(state)) return false;
  return signOutStatus.status !== 'error' || signOutStatus.result === 'refused' ||
    (signOutStatus.result === 'still-signed-in' && signOutStatus.userId === access.userId);
}

function asApiError(error: unknown) {
  return error instanceof ApiError ? error : new ApiError('network');
}

export const useSessionStore = create<SessionStore>((set, get) => {
  let active = false;
  let frozen = false;
  let writing = false;
  let readVersion = 0;
  let previousIdentity: PreviousIdentity | undefined;
  let identityCheck: IdentityCheck = 'ordinary';
  let broadcast: ((signal: SessionSignal) => void) | undefined;

  function cancelRead() {
    readVersion++;
    void queryClient.cancelQueries(currentUserFilter);
  }

  function clearCurrentUser() {
    cancelRead();
    queryClient.removeQueries(currentUserFilter);
  }

  function endSession(end?: EndedSession) {
    previousIdentity = end;
    identityCheck = 'ordinary';
    const access: SessionAccess = end?.kind === 'expired'
      ? { status: 'anonymous', reason: 'expired', resumeUserId: end.canResume ? end.userId : undefined }
      : { status: 'anonymous', reason: end?.kind ?? 'initial' };
    set({ access, signOutStatus: idleSignOut });
    clearCurrentUser();
  }

  async function confirmIdentity() {
    if (!active || frozen || writing) return;
    const version = readVersion;
    const result = await queryClient.query(currentUserQuery).then(
      ({ userId }) => ({ ok: true as const, userId }),
      (error: unknown) => ({ ok: false as const, error }),
    );
    if (version !== readVersion) return;
    readVersion++;

    if (result.ok) {
      const before = previousIdentity;
      const sameUser = before?.kind === 'confirmed' && before.userId === result.userId;
      let arrival: Arrival = sameUser ? before.arrival : 'regular';
      if (before?.kind === 'expired' && before.userId === result.userId && before.canResume) arrival = 'resume';
      else if (before && !sameUser) arrival = 'home';
      previousIdentity = { kind: 'confirmed', userId: result.userId, arrival };
      identityCheck = 'ordinary';
      const { access, signOutStatus: previousSignOut } = get();
      let signOutStatus = sameUser ? previousSignOut : idleSignOut;
      if (signOutStatus.status === 'error' && signOutStatus.result === 'unconfirmed') {
        signOutStatus = signOutStatus.userId === result.userId
          ? { ...signOutStatus, result: 'still-signed-in', userId: result.userId }
          : idleSignOut;
      }
      set({
        access: sameUser && access.status === 'authenticated' && access.arrival === arrival && !access.recovery
          ? access
          : { status: 'authenticated', userId: result.userId, arrival },
        signOutStatus,
      });
      return result.userId;
    }

    const error = asApiError(result.error);
    if (isCancelledError(result.error) || error.kind === 'cancelled') return;
    const { access, signOutStatus } = get();
    const unconfirmedSignOut = signOutStatus.status === 'error' && signOutStatus.result === 'unconfirmed';
    if (error.kind === 'unauthorized') {
      if (identityCheck === 'after-login') {
        set({ access: { status: 'login-unconfirmed', error } });
        clearCurrentUser();
        return;
      }
      const before = previousIdentity;
      const leaving = identityCheck === 'logout' || before?.kind === 'logout' || unconfirmedSignOut;
      const localCheck = identityCheck === 'ordinary';
      if (leaving) {
        endSession({ kind: 'logout' });
        if (unconfirmedSignOut && localCheck) broadcast?.('logout');
      } else if (before) {
        const canResume = before.kind === 'expired' ? before.canResume : before.arrival !== 'home';
        endSession({ kind: 'expired', userId: before.userId, canResume });
        if (before.kind === 'confirmed' && localCheck) broadcast?.('expired');
      } else {
        endSession();
      }
    } else if (error.kind === 'forbidden') {
      set({ access: { status: 'restricted', error } });
      clearCurrentUser();
    } else if (access.status === 'authenticated') {
      set({ access: { ...access, recovery: { status: 'error', error } } });
    } else {
      set({ access: { status: 'error', error } });
    }
  }

  function hideIdentity() {
    if (get().access.status !== 'checking') set({ access: { status: 'checking' } });
    clearCurrentUser();
  }

  return {
    access: { status: 'checking' },
    signingIn: false,
    signOutStatus: idleSignOut,
    setActive(nextActive) {
      if (active === nextActive) return;
      active = nextActive;
      if (!active) {
        hideIdentity();
        return;
      }
      const version = readVersion;
      // StrictMode 会立即清理并重新激活首次挂载的路由。
      queueMicrotask(() => {
        if (version === readVersion) void confirmIdentity();
      });
    },
    setFrozen(nextFrozen) {
      frozen = nextFrozen;
      if (frozen) hideIdentity();
      else void confirmIdentity();
    },
    setBroadcast(nextBroadcast) {
      broadcast = nextBroadcast;
    },
    receiveSignal(signal) {
      if (signal === 'expired' && previousIdentity?.kind === 'expired' && !writing) return;
      if (signal !== 'login' && !previousIdentity && !writing && !queryClient.isFetching(currentUserFilter)) return;
      hideIdentity();
      identityCheck = signal;
      void confirmIdentity();
    },
    becameVisible() {
      const { access } = get();
      if (access.status === 'authenticated' && access.recovery?.status !== 'checking') void confirmIdentity();
    },
    completeArrival(session) {
      if (get().access !== session || previousIdentity?.kind !== 'confirmed') return;
      previousIdentity = { ...previousIdentity, arrival: 'regular' };
      set({ access: { ...session, arrival: 'regular' } });
    },
    async retryIdentity() {
      const { access } = get();
      if (!active || frozen || writing) return;
      if (access.status === 'authenticated') {
        if (access.recovery?.status !== 'error') return;
      } else if (access.status === 'error' || access.status === 'restricted' || access.status === 'login-unconfirmed') {
        set({ access: { status: 'checking' } });
      } else {
        return;
      }
      await confirmIdentity();
    },
    async signIn(credentials) {
      const { access } = get();
      if (!active || frozen || writing || (access.status !== 'anonymous' && access.status !== 'login-unconfirmed')) return;
      writing = true;
      cancelRead();
      const version = readVersion;
      set({ signingIn: true });
      const result = await login(credentials).then(
        () => undefined,
        (error: unknown) => asApiError(error),
      );
      writing = false;
      set({ signingIn: false });
      if (result) {
        if (version !== readVersion) void confirmIdentity();
        throw result;
      }

      broadcast?.('login');
      hideIdentity();
      identityCheck = 'after-login';
      await confirmIdentity();
    },
    async signOut() {
      if (!active || frozen || writing || !canSignOut(get())) return;
      const { access, signOutStatus } = get();
      const userId = access.status === 'authenticated' ? access.userId : undefined;
      if (access.status === 'authenticated' && signOutStatus.status === 'error' && signOutStatus.result === 'still-signed-in') {
        cancelRead();
        set({
          access: { ...access, recovery: { status: 'checking' } },
          signOutStatus: { ...signOutStatus, result: 'unconfirmed' },
        });
        const recheckedUserId = await confirmIdentity();
        if (recheckedUserId !== userId || !active || frozen || writing || !canSignOut(get())) return;
      }

      writing = true;
      identityCheck = 'ordinary';
      cancelRead();
      const version = readVersion;
      set({ signOutStatus: { status: 'pending' } });
      const result = await logout().then(
        () => undefined,
        (error: unknown) => asApiError(error),
      );
      writing = false;
      if (!result || result.kind === 'unauthorized') {
        if (version !== readVersion) {
          previousIdentity = { kind: 'logout' };
          identityCheck = 'ordinary';
          set({ signOutStatus: idleSignOut });
          broadcast?.('logout');
          await confirmIdentity();
        } else {
          endSession({ kind: 'logout' });
          broadcast?.('logout');
        }
        return;
      }

      if (result.kind === 'forbidden' || result.kind === 'business') {
        set({ signOutStatus: { status: 'error', error: result, result: 'refused' } });
        if (version !== readVersion) await confirmIdentity();
        return;
      }

      const currentAccess = get().access;
      set({
        access: currentAccess.status === 'authenticated'
          ? { ...currentAccess, recovery: { status: 'checking' } }
          : currentAccess,
        signOutStatus: { status: 'error', error: result, result: 'unconfirmed', userId },
      });
      await confirmIdentity();
    },
  };
});

export function useSessionAccess() {
  return useSessionStore((state) => state.access);
}

export function useSessionCanAct() {
  return useSessionStore(canUseSession);
}

export function useCompleteSessionArrival() {
  return useSessionStore((state) => state.completeArrival);
}
