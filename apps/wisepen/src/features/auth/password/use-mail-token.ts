import type { useSessionStore } from '@wisepen/auth';
import * as React from 'react';
import { createPath, useLocation, useNavigate, useNavigationType } from 'react-router';

export function isMailLinkSessionChecking({
  access,
  signingIn,
}: ReturnType<typeof useSessionStore.getState>) {
  return (
    signingIn ||
    access.status === 'checking' ||
    (access.status === 'authenticated' && access.recovery?.status === 'checking')
  );
}

export function readMailToken(search: string): string | undefined {
  try {
    decodeURI(search);
  } catch {
    return;
  }
  const values = new URLSearchParams(search).getAll('token');
  if (values.length === 1 && values[0].trim()) return values[0];
}

export function useMailToken() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const params = new URLSearchParams(location.search);
  const needsCleanup = params.has('token');
  params.delete('token');
  const cleanPath = createPath({ ...location, search: params.toString() });

  const [entry, setEntry] = React.useState(() => ({
    key: location.key,
    entryKey: location.key,
    cleanup: needsCleanup ? cleanPath : undefined,
    token: readMailToken(location.search),
  }));
  if (entry.key !== location.key) {
    const scrubbed =
      navigationType === 'REPLACE' && !needsCleanup && entry.cleanup === createPath(location);
    setEntry({
      key: location.key,
      entryKey: scrubbed ? entry.entryKey : location.key,
      cleanup: needsCleanup ? cleanPath : undefined,
      token: scrubbed ? entry.token : readMailToken(location.search),
    });
  }

  const cleanedKey = React.useRef<string | undefined>(undefined);
  React.useLayoutEffect(() => {
    if (!needsCleanup || cleanedKey.current === location.key) return;
    cleanedKey.current = location.key;
    void navigate(cleanPath, { replace: true, preventScrollReset: true });
  }, [cleanPath, location.key, navigate, needsCleanup]);

  return {
    token: entry.token,
    entryKey: entry.entryKey,
    clearToken: () => setEntry((current) => ({ ...current, token: undefined })),
  };
}
