import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const signalThemeIds = [
  'red',
  'orange',
  'yellow',
  'green',
  'mint',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'purple',
  'pink',
  'brown',
] as const;

export type SignalThemeId = (typeof signalThemeIds)[number];

export interface SignalThemeOption {
  id: SignalThemeId;
  label: string;
  color: string;
}

/* 色值来自 Apple Human Interface Guidelines《Color》的 System colors 浅色默认档。 */
export const signalThemeOptions: readonly SignalThemeOption[] = [
  { id: 'red', label: '红色', color: '#FF383C' },
  { id: 'orange', label: '橙色', color: '#FF8D28' },
  { id: 'yellow', label: '黄色', color: '#FFCC00' },
  { id: 'green', label: '绿色', color: '#34C759' },
  { id: 'mint', label: '薄荷绿', color: '#00C8B3' },
  { id: 'teal', label: '青绿', color: '#00C3D0' },
  { id: 'cyan', label: '青色', color: '#00C0E8' },
  { id: 'blue', label: '蓝色', color: '#0088FF' },
  { id: 'indigo', label: '靛蓝', color: '#6155F5' },
  { id: 'purple', label: '紫色', color: '#CB30E0' },
  { id: 'pink', label: '粉色', color: '#FF2D55' },
  { id: 'brown', label: '棕色', color: '#AC7F5E' },
];

export const DEFAULT_SIGNAL_THEME: SignalThemeId = 'orange';

export function isSignalThemeId(value: unknown): value is SignalThemeId {
  return typeof value === 'string' && signalThemeIds.includes(value as SignalThemeId);
}

export function applySignalTheme(theme: SignalThemeId) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.signalTheme = theme;
}

interface SignalThemeStore {
  theme: SignalThemeId;
  setTheme: (theme: SignalThemeId) => void;
}

export const useSignalThemeStore = create<SignalThemeStore>()(
  persist(
    (set) => ({
      theme: DEFAULT_SIGNAL_THEME,
      setTheme(theme) {
        set({ theme });
        applySignalTheme(theme);
      },
    }),
    {
      name: 'wisepen:signal-theme',
      partialize: (state) => ({ theme: state.theme }),
      merge: (persistedState, currentState) => {
        const theme =
          persistedState !== null &&
          typeof persistedState === 'object' &&
          'theme' in persistedState
            ? persistedState.theme
            : undefined;
        return {
          ...currentState,
          theme: isSignalThemeId(theme) ? theme : currentState.theme,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) applySignalTheme(state.theme);
      },
    },
  ),
);
