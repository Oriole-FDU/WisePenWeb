import { buttonVariants } from '@wisepen/base-components/components/button';
import { ArrowRight } from 'lucide-react';
import type * as React from 'react';

const Page: React.FC = () => {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="m-0 text-[clamp(1.5rem,4vw,2rem)] font-semibold">首页</h1>
          {__WISEPEN_FORUM_URL__ && (
            <p className="mt-2 mb-0 text-sm text-muted-foreground">
              进入 WisePen 论坛，浏览社区、帖子与管理工具。
            </p>
          )}
        </div>
        {__WISEPEN_FORUM_URL__ && (
          <a href={__WISEPEN_FORUM_URL__} className={buttonVariants({ size: 'sm' })}>
            进入论坛
            <ArrowRight aria-hidden="true" />
          </a>
        )}
      </div>
    </main>
  );
};

export default Page;
