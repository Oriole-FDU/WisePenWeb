import { useSidebar } from '@wisepen/base-components/components/sidebar';
import { cn } from 'cn';
import type * as React from 'react';

interface ForumColumnProps {
  children: React.ReactNode;
  className?: string;
}

export const ForumColumn: React.FC<ForumColumnProps> = ({ children, className }) => {
  const { isMobile, state } = useSidebar();
  const marginLeft =
    state === 'expanded'
      ? 'max(0px, calc((100vw - 48rem) / 2 - var(--sidebar-width)))'
      : 'max(0px, calc((100vw - 48rem) / 2 - var(--sidebar-width-icon) - 3rem))';

  return (
    <div
      className={cn(
        'mx-auto w-full max-w-3xl flex-1 px-4 py-2 transition-[margin-left] duration-200 ease-linear motion-reduce:transition-none sm:px-6 sm:py-4',
        className,
      )}
      style={isMobile ? undefined : { marginLeft }}
    >
      {children}
    </div>
  );
};
