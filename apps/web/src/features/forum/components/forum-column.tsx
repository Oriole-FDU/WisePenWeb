import { useSidebar } from '@wisepen/base-components/components/sidebar';
import { cn } from 'cn';
import type * as React from 'react';

interface ForumColumnProps {
  children: React.ReactNode;
  className?: string;
  width?: 'default' | 'wide';
}

const columnWidths = {
  default: 'max-w-3xl',
  wide: 'max-w-5xl',
} as const;
const columnAlignWidth = '48rem';

export const ForumColumn: React.FC<ForumColumnProps> = ({
  children,
  className,
  width = 'default',
}) => {
  const { isMobile, state } = useSidebar();
  const columnWidth = columnWidths[width];
  // 宽版从默认内容列左缘向右扩展，保证各版面标题与内容起点一致。
  const marginLeft =
    state === 'expanded'
      ? `max(0px, calc((100vw - ${columnAlignWidth}) / 2 - var(--sidebar-width)))`
      : `max(0px, calc((100vw - ${columnAlignWidth}) / 2 - var(--sidebar-width-icon) - 3rem))`;

  return (
    <div
      className={cn(
        'mx-auto w-full flex-1 px-4 py-2 transition-[margin-left] duration-200 ease-linear motion-reduce:transition-none sm:px-6 sm:py-4',
        columnWidth,
        className,
      )}
      style={isMobile ? undefined : { marginLeft }}
    >
      {children}
    </div>
  );
};
