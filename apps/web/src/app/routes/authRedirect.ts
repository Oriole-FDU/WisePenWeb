import { matchPath, matchRoutes, type Path, parsePath } from 'react-router';

import { HOME_PATH, LOGIN_PATH } from './paths';
import { protectedRoutes } from './protectedRoutes';

const unsafeCharacters = /[\\\p{Cc}]/u;

export function safeProtectedTarget(target: string): string {
  if (!target.startsWith('/') || unsafeCharacters.test(target)) return HOME_PATH;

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
      return HOME_PATH;
    }

    decodeURI(search);
    decodeURI(hash);
  } catch {
    return HOME_PATH;
  }

  const matches = matchRoutes(protectedRoutes, { pathname });
  if (!matches || matches.some(({ route }) => route.path?.includes('*'))) return HOME_PATH;
  const page = matches.at(-1)?.route;
  if (!page || page.children?.length || !(page.element || page.Component)) return HOME_PATH;
  return target;
}

export function loginPathFor({ pathname, search, hash }: Path): string {
  const params = new URLSearchParams({ redirect: safeProtectedTarget(pathname + search + hash) });
  return `${LOGIN_PATH}?${params}`;
}

export function readLoginTarget(search: string): string {
  try {
    decodeURI(search);
  } catch {
    return HOME_PATH;
  }
  const targets = new URLSearchParams(search).getAll('redirect');
  return targets.length === 1 ? safeProtectedTarget(targets[0]) : HOME_PATH;
}
