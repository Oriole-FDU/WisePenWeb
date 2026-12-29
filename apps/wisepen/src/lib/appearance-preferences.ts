import * as React from 'react';

export type MainLanguage = 'zh-CN' | 'en-US';
export type ThemeMode = 'system' | 'light' | 'dark';

const languageKey = 'wisepen:language';
const themeKey = 'heroui-theme';
const darkPreference = '(prefers-color-scheme: dark)';

function readPreference(key: string) {
  try {
    if (typeof window !== 'undefined') return window.localStorage.getItem(key);
  } catch {
    // 无法读取时使用浏览器偏好。
  }
}

function writePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function normalizeLanguage(value: string | null | undefined): MainLanguage | undefined {
  const language = value?.toLowerCase().split('-')[0];
  if (language === 'en') return 'en-US';
  if (language === 'zh') return 'zh-CN';
}

function readInitialLanguage(): MainLanguage {
  if (typeof window === 'undefined') return 'zh-CN';
  const saved = normalizeLanguage(readPreference(languageKey));
  if (saved) return saved;
  for (const language of window.navigator.languages ?? []) {
    const supported = normalizeLanguage(language);
    if (supported) return supported;
  }
  return normalizeLanguage(window.navigator.language) ?? 'zh-CN';
}

function readInitialTheme(): ThemeMode {
  const saved = readPreference(themeKey);
  return saved === 'dark' || saved === 'light' ? saved : 'system';
}

let language = readInitialLanguage();
let theme = readInitialTheme();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLanguage() {
  return React.useSyncExternalStore(subscribe, () => language);
}

export function useThemeMode() {
  return React.useSyncExternalStore(subscribe, () => theme);
}

export function setLanguage(value: MainLanguage) {
  language = value;
  const saved = writePreference(languageKey, value);
  listeners.forEach((listener) => listener());
  return saved;
}

export function setThemeMode(value: ThemeMode) {
  theme = value;
  const saved = writePreference(themeKey, value);
  listeners.forEach((listener) => listener());
  return saved;
}

function applyTheme(mode: ThemeMode, prefersDark = false) {
  const dark = mode === 'dark' || (mode === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

export function applyInitialTheme() {
  applyTheme(theme, theme === 'system' && window.matchMedia?.(darkPreference).matches);
}

export function useMainTheme() {
  const mode = useThemeMode();
  React.useLayoutEffect(() => {
    const media = mode === 'system' ? window.matchMedia?.(darkPreference) : undefined;
    const update = () => applyTheme(mode, media?.matches);
    update();
    media?.addEventListener?.('change', update);
    return () => media?.removeEventListener?.('change', update);
  }, [mode]);
}
