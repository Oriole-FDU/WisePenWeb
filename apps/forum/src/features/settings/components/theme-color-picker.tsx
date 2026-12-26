import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from '@wisepen/base-components/components/field';
import { cn } from 'cn';
import { Check } from 'lucide-react';
import type * as React from 'react';
import { signalThemeOptions, useSignalThemeStore } from '@/lib/signal-theme';

export const ThemeColorPicker: React.FC = () => {
  const theme = useSignalThemeStore((state) => state.theme);
  const setTheme = useSignalThemeStore((state) => state.setTheme);

  return (
    <FieldSet className="gap-2">
      <FieldLegend variant="label" className="mb-1">
        主题色
      </FieldLegend>
      <FieldDescription className="mt-0 text-xs">用于未读、选中和位置提示</FieldDescription>
      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {signalThemeOptions.map((option) => {
          const selected = option.id === theme;

          return (
            <label
              key={option.id}
              className={cn(
                'relative flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-sm transition-colors outline-none select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2',
                selected
                  ? 'border-transparent bg-signal-soft font-medium text-foreground'
                  : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <input
                type="radio"
                name="signal-theme"
                value={option.id}
                checked={selected}
                className="sr-only"
                onChange={() => setTheme(option.id)}
              />
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: option.color }}
              />
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              {selected && (
                <Check aria-hidden="true" className="size-3.5 shrink-0 text-signal-ink" />
              )}
            </label>
          );
        })}
      </div>
    </FieldSet>
  );
};
