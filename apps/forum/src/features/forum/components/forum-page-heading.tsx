import { cn } from 'cn';
import type * as React from 'react';

import { ForumBackButton } from './forum-back-button';

interface ForumPageHeadingProps {
  actions?: React.ReactNode;
  backFallback?: string;
  className?: string;
  id?: string;
  title: string;
}

export const ForumPageHeading: React.FC<ForumPageHeadingProps> = ({
  actions,
  backFallback,
  className,
  id,
  title,
}) => {
  return (
    <header className={cn('flex items-center justify-between gap-3 pb-4', className)}>
      <div className="flex min-w-0 items-center gap-2">
        {backFallback && <ForumBackButton fallbackTo={backFallback} iconOnly />}
        <h1
          id={id}
          className="m-0 text-2xl leading-8 font-semibold tracking-tight text-foreground"
        >
          {title}
        </h1>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
};
