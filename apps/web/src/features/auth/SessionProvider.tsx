import { type ReactNode, useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { ApiError } from '@/apis/request';

import { getCurrentUser, type LoginRequest, login, logout } from './authApi';
import { type AnonymousReason, SessionContext, type SessionState, type SignOutStatus } from './session';

type SessionSignal = 'login' | 'logout' | 'expired';

type IdentityCheck = {
  afterLogin?: boolean;
  anonymousReason?: AnonymousReason;
};

type SessionWrite = {
  promise: Promise<void>;
  recheck?: IdentityCheck;
};

type SessionOperations = {
  confirmed: boolean;
  cached: boolean;
  read?: { controller: AbortController; promise: Promise<void> };
  write?: SessionWrite;
  channel?: BroadcastChannel;
};

function cancelRead(operations: SessionOperations) {
  const previous = operations.read;
  operations.read = undefined;
  previous?.controller.abort();
}

function broadcast(operations: SessionOperations, signal: SessionSignal) {
  try {
    operations.channel?.postMessage(signal);
  } catch {
    // 标签页通信不可用时，本页仍按服务器响应更新会话。
  }
}

function asApiError(error: unknown) {
  return error instanceof ApiError ? error : new ApiError('network');
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>({ status: 'checking' });
  const activeOperations = useRef<SessionOperations | null>(null);

  const confirmSession = useCallback(
    (operations: SessionOperations, { afterLogin = false, anonymousReason }: IdentityCheck = {}) => {
      if (operations.read) return operations.read.promise;

      const controller = new AbortController();
      const promise = getCurrentUser(controller.signal)
        .then(
          (user) => {
            if (operations.read?.controller !== controller) return;
            operations.confirmed = true;
            setSession((current) => ({
              status: 'authenticated',
              user,
              signOut: current.status === 'authenticated' && current.user.userId === user.userId
                ? current.signOut
                : { status: 'idle' },
            }));
          },
          (failure: unknown) => {
            if (operations.read?.controller !== controller) return;
            const error = asApiError(failure);
            if (error.kind === 'unauthorized' && !afterLogin) {
              const reason = anonymousReason ?? (operations.confirmed ? 'expired' : 'initial');
              operations.confirmed = false;
              setSession({ status: 'anonymous', reason });
              if (anonymousReason === undefined && reason === 'expired') broadcast(operations, reason);
            } else if (error.kind !== 'cancelled') {
              setSession({ status: 'error', error, afterLogin });
            }
          },
        )
        .finally(() => {
          if (operations.read?.controller === controller) operations.read = undefined;
        });

      operations.read = { controller, promise };
      return promise;
    },
    [],
  );

  function runWrite(
    operations: SessionOperations,
    request: () => Promise<void>,
    applyResult: (error: ApiError | undefined) => void | Promise<void>,
  ) {
    if (operations.write) return operations.write.promise;
    cancelRead(operations);
    const write: SessionWrite = {
      promise: request()
        .then(() => undefined, asApiError)
        .then((error) => {
          if (operations.write !== write) return;
          operations.write = undefined;
          if (operations.cached) return;
          if (write.recheck) return confirmSession(operations, write.recheck);
          return applyResult(error);
        }),
    };
    operations.write = write;
    return write.promise;
  }

  function setSignOutStatus(signOut: SignOutStatus) {
    setSession((current) =>
      current.status === 'authenticated' ? { ...current, signOut } : current,
    );
  }

  async function signIn(credentials: LoginRequest) {
    const operations = activeOperations.current;
    if (!operations || operations.cached) return;
    return runWrite(
      operations,
      () => {
        setSession((current) =>
          current.status === 'error' && current.afterLogin
            ? { status: 'anonymous', reason: 'initial' }
            : current,
        );
        return login(credentials);
      },
      (error) => {
        if (error) throw error;
        operations.confirmed = false;
        broadcast(operations, 'login');
        setSession({ status: 'checking' });
        return confirmSession(operations, { afterLogin: true });
      },
    );
  }

  async function signOut() {
    const operations = activeOperations.current;
    if (!operations?.confirmed || operations.cached || operations.write || session.status !== 'authenticated') {
      return;
    }
    setSignOutStatus({ status: 'pending' });
    return runWrite(operations, logout, (error) => {
      if (error && error.kind !== 'unauthorized') {
        setSignOutStatus(error.kind === 'cancelled' ? { status: 'idle' } : { status: 'error', error });
        return;
      }
      operations.confirmed = false;
      setSession({ status: 'anonymous', reason: 'logout' });
      broadcast(operations, 'logout');
    });
  }

  function retry() {
    const operations = activeOperations.current;
    if (operations && !operations.cached && !operations.write && session.status === 'error') {
      setSession({ status: 'checking' });
      return confirmSession(operations, { afterLogin: session.afterLogin });
    }
  }

  const recheckVisibleSession = useEffectEvent((operations: SessionOperations) => {
    if (
      document.visibilityState === 'visible' &&
      operations.confirmed &&
      !operations.cached &&
      !operations.write &&
      session.status === 'authenticated'
    ) {
      void confirmSession(operations);
    }
  });

  useEffect(() => {
    const operations: SessionOperations = { confirmed: false, cached: false };
    activeOperations.current = operations;

    function handleSignal({ data }: MessageEvent<unknown>) {
      if (operations.cached) return;
      if (data !== 'login' && data !== 'logout' && data !== 'expired') return;
      let reason: AnonymousReason = data === 'login' ? 'initial' : 'logout';
      if (data === 'expired' && operations.confirmed) reason = 'expired';
      cancelRead(operations);
      operations.confirmed = false;

      if (operations.write) {
        // 写入响应仍可能修改 Cookie，等写入结束后再读取最新身份。
        operations.write.recheck = { anonymousReason: reason };
        setSession({ status: 'checking' });
      } else if (data === 'login') {
        setSession({ status: 'checking' });
        void confirmSession(operations, { anonymousReason: reason });
      } else {
        setSession((current) =>
          current.status === 'anonymous' ? current : { status: 'anonymous', reason },
        );
      }
    }

    function handleVisibility() {
      recheckVisibleSession(operations);
    }

    function hideCachedPage(event: PageTransitionEvent) {
      if (!event.persisted) return;
      operations.cached = true;
      cancelRead(operations);
      if (operations.write) operations.write.recheck ??= {};
      // 浏览器保存页面快照前移除身份与受保护内容。
      flushSync(() => setSession({ status: 'checking' }));
    }

    function restoreCachedPage(event: PageTransitionEvent) {
      if (!event.persisted) return;
      operations.cached = false;
      if (!operations.write) void confirmSession(operations);
    }

    try {
      operations.channel = new BroadcastChannel('wisepenweb:session');
      operations.channel.addEventListener('message', handleSignal);
    } catch {
      // 当前页面的登录与退出不依赖跨标签页通信。
    }
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', hideCachedPage);
    window.addEventListener('pageshow', restoreCachedPage);
    void confirmSession(operations);

    return () => {
      activeOperations.current = null;
      operations.write = undefined;
      cancelRead(operations);
      operations.channel?.removeEventListener('message', handleSignal);
      operations.channel?.close();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', hideCachedPage);
      window.removeEventListener('pageshow', restoreCachedPage);
    };
  }, [confirmSession]);

  return <SessionContext value={{ session, signIn, signOut, retry }}>{children}</SessionContext>;
}
