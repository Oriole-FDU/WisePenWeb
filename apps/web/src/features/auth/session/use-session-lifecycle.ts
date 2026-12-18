import { useEffect, useLayoutEffect } from 'react';
import { flushSync } from 'react-dom';

import { useSessionStore } from './session-store';

export function useSessionLifecycle() {
  useEffect(() => {
    const { setFrozen, setBroadcast, receiveSignal, becameVisible } = useSessionStore.getState();
    let channel: BroadcastChannel | undefined;

    function handleSignal({ data }: MessageEvent<unknown>) {
      if (data === 'login' || data === 'logout' || data === 'expired') receiveSignal(data);
    }

    function handleVisibility() {
      if (document.visibilityState === 'visible') becameVisible();
    }

    function hideCachedPage(event: PageTransitionEvent) {
      if (event.persisted) flushSync(() => setFrozen(true));
    }

    function restoreCachedPage(event: PageTransitionEvent) {
      if (event.persisted) setFrozen(false);
    }

    try {
      channel = new BroadcastChannel('wisepenweb:session');
      channel.addEventListener('message', handleSignal);
    } catch {
      // 当前页面的登录与退出不依赖跨标签页通信。
    }
    setBroadcast((signal) => {
      try {
        channel?.postMessage(signal);
      } catch {
        // 标签页通信不可用时，本页仍按服务器响应更新会话。
      }
    });
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', hideCachedPage);
    window.addEventListener('pageshow', restoreCachedPage);
    return () => {
      setBroadcast(undefined);
      channel?.removeEventListener('message', handleSignal);
      channel?.close();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', hideCachedPage);
      window.removeEventListener('pageshow', restoreCachedPage);
    };
  }, []);
}

export function useSessionRoute() {
  useLayoutEffect(() => {
    const { setActive } = useSessionStore.getState();
    setActive(true);
    return () => setActive(false);
  }, []);
}
