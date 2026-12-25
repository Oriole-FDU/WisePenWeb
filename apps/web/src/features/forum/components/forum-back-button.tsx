import { buttonVariants } from '@wisepen/base-components/components/button';
import { cn } from 'cn';
import { ArrowLeft } from 'lucide-react';
import type * as React from 'react';
import { useBackNavigation } from '@/hooks/use-back-navigation';

interface ForumBackButtonProps {
  className?: string;
  fallbackTo: string;
  iconOnly?: boolean;
}

export const ForumBackButton: React.FC<ForumBackButtonProps> = ({
  className,
  fallbackTo,
  iconOnly = false,
}) => {
  const handleBack = useBackNavigation(fallbackTo);

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={iconOnly ? '返回' : undefined}
      title={iconOnly ? '返回' : undefined}
      className={cn(
        iconOnly
          ? buttonVariants({
              variant: 'ghost',
              size: 'icon',
              className: 'rounded-full text-muted-foreground',
            })
          : buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 w-fit rounded-lg text-muted-foreground',
            }),
        className,
      )}
    >
      <ArrowLeft aria-hidden="true" />
      {!iconOnly && '返回'}
    </button>
  );
};
