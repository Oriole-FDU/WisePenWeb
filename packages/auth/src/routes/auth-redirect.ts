import type * as React from 'react';
import { matchPath, matchRoutes, parsePath, type RouteObject } from 'react-router';

export const LOGIN_PATH = '/login';

export interface SessionRouteConfig {
  homePath: string;
  protectedRoutes: RouteObject[];
  publicRoutes?: RouteObject[];
  loginLinks?: React.ReactNode;
}

interface LoginTarget {
  pathname: string;
  search?: string;
  hash?: string;
}

const unsafeCharacters = /[\\\p{Cc}]/u;

export function safeProtectedTarget(
  target: string,
  { homePath, protectedRoutes }: SessionRouteConfig
): string {
  if (!target.startsWith('/') || unsafeCharacters.test(target)) return homePath;

  const { pathname = '', search = '', hash = '' } = parsePath(target);
  try {
    const decodedPath = decodeURIComponent(pathname);
    // 解码后仍含转义序列的路径在不同层可能被解释成另一个地址。
    if (
      pathname.includes('//') ||
      /%2f/i.test(pathname) ||
      unsafeCharacters.test(decodedPath) ||
      /[?#]|%[\da-f]{2}|(?:^|\/)\.{1,2}(?:\/|$)/i.test(decodedPath) ||
      new URL(target, 'https://wisepen.invalid').pathname !== pathname ||
      matchPath(LOGIN_PATH, decodedPath)
    ) {
      return homePath;
    }

    decodeURI(search);
    decodeURI(hash);
  } catch {
    return homePath;
  }

  const matches = matchRoutes(protectedRoutes, { pathname });
  if (!matches || matches.some(({ route }) => route.path?.includes('*'))) return homePath;
  const page = matches.at(-1)?.route;
  if (!page || page.children?.length || !(page.element || page.Component)) return homePath;
  return target;
}

export function loginPathFor(
  { pathname, search = '', hash = '' }: LoginTarget,
  config: SessionRouteConfig
): string {
  const params = new URLSearchParams({
    redirect: safeProtectedTarget(pathname + search + hash, config),
  });
  return `${LOGIN_PATH}?${params}`;
}

export function readLoginTarget(search: string, config: SessionRouteConfig): string {
  try {
    decodeURI(search);
  } catch {
    return config.homePath;
  }
  const targets = new URLSearchParams(search).getAll('redirect');
  return targets.length === 1 ? safeProtectedTarget(targets[0], config) : config.homePath;
}
