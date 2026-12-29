import { buttonVariants } from '@wisepen/base-components/components/button';
import * as React from 'react';
import { Link } from 'react-router';

import {
  type MainLanguage,
  setLanguage,
  setThemeMode,
  type ThemeMode,
  useLanguage,
  useThemeMode,
} from '@/lib/appearance-preferences';

const copy = {
  'zh-CN': {
    title: '外观',
    account: '返回个人中心',
    browser: '偏好仅应用于当前浏览器的 WisePen 主站。',
    language: '界面语言',
    theme: '明暗模式',
    system: '跟随系统',
    light: '浅色',
    dark: '深色',
    storageError: '浏览器未保存这项偏好。当前页面已应用选择。',
  },
  'en-US': {
    title: 'Appearance',
    account: 'Back to personal center',
    browser: 'Preferences apply to the main WisePen site in this browser.',
    language: 'Interface language',
    theme: 'Color mode',
    system: 'Follow system',
    light: 'Light',
    dark: 'Dark',
    storageError:
      'The browser could not save this preference. Your choice is applied on this page.',
  },
};

const languages = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en-US', label: 'English' },
] as const satisfies readonly { value: MainLanguage; label: string }[];
const themeModes = ['system', 'light', 'dark'] as const satisfies readonly ThemeMode[];

interface AppearancePageProps {
  accountPath: string;
}

export const AppearancePage: React.FC<AppearancePageProps> = ({ accountPath }) => {
  const language = useLanguage();
  const theme = useThemeMode();
  const text = copy[language];
  const id = React.useId();
  const [languageSaved, setLanguageSaved] = React.useState(true);
  const [themeSaved, setThemeSaved] = React.useState(true);

  return (
    <main
      lang={language}
      aria-labelledby={id}
      className="mx-auto grid w-full max-w-5xl content-start gap-5 px-4 py-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 id={id} className="text-2xl font-semibold tracking-tight">
            {text.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{text.browser}</p>
        </div>
        <Link to={accountPath} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          {text.account}
        </Link>
      </header>
      <section className="grid gap-5 rounded-lg border bg-card p-4 text-card-foreground sm:p-5">
        <fieldset className="min-w-0">
          <legend className="mb-3 font-semibold">{text.language}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {languages.map(({ value, label }) => (
              <label
                key={value}
                lang={value}
                className="inline-flex min-h-8 items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name={`${id}-language`}
                  value={value}
                  className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  checked={language === value}
                  onChange={() => setLanguageSaved(setLanguage(value))}
                />
                {label}
              </label>
            ))}
          </div>
          {!languageSaved && (
            <output className="mt-2 block text-sm text-destructive">{text.storageError}</output>
          )}
        </fieldset>
        <fieldset className="min-w-0 border-t pt-3">
          <legend className="mb-2 font-semibold">{text.theme}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {themeModes.map((mode) => (
              <label key={mode} className="inline-flex min-h-8 items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={`${id}-theme`}
                  value={mode}
                  className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  checked={theme === mode}
                  onChange={() => setThemeSaved(setThemeMode(mode))}
                />
                {text[mode]}
              </label>
            ))}
          </div>
          {!themeSaved && (
            <output className="mt-2 block text-sm text-destructive">{text.storageError}</output>
          )}
        </fieldset>
      </section>
    </main>
  );
};
