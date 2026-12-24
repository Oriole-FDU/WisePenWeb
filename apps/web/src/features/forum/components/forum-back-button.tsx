import { buttonVariants } from '@wisepen/base-components/components/button';
import { ArrowLeft } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

interface ForumBackButtonProps {
  to: string;
}

export const ForumBackButton: React.FC<ForumBackButtonProps> = ({ to }) => {
  return (
    <Link
      to={to}
      className={buttonVariants({
        variant: 'ghost',
        size: 'sm',
        className: '-ml-2.5 w-fit rounded-lg text-muted-foreground',
      })}
    >
      <ArrowLeft aria-hidden="true" />
      返回
    </Link>
  );
};
