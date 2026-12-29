import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from '@wisepen/base-components/components/carousel';
import { cn } from 'cn';
import * as React from 'react';

import { forumPosters } from '../../data/posters';
import type { ForumPoster, ForumPosterTheme } from '../../types/forum-poster';

const AUTO_PLAY_INTERVAL = 7000;

const posterThemes: Record<
  ForumPosterTheme,
  { accent: string; card: string; copy: string; meta: string; number: string; orb: string }
> = {
  ink: {
    card: 'bg-neutral-900 text-neutral-50',
    copy: 'text-neutral-300',
    meta: 'text-neutral-400',
    accent: 'bg-signal',
    number: 'text-signal',
    orb: 'bg-white/5',
  },
  paper: {
    card: 'border border-border bg-card text-foreground',
    copy: 'text-muted-foreground',
    meta: 'text-muted-foreground',
    accent: 'bg-signal-ink',
    number: 'text-signal-ink',
    orb: 'bg-signal/10',
  },
  slate: {
    card: 'bg-neutral-100 text-foreground',
    copy: 'text-neutral-600',
    meta: 'text-neutral-600',
    accent: 'bg-signal-ink',
    number: 'text-signal-ink',
    orb: 'bg-signal/10',
  },
  mist: {
    card: 'bg-signal-soft text-foreground',
    copy: 'text-foreground/75',
    meta: 'text-foreground/70',
    accent: 'bg-signal-ink',
    number: 'text-signal-ink',
    orb: 'bg-signal/15',
  },
};

interface PosterCardProps {
  index: number;
  poster: ForumPoster;
}

const PosterCard: React.FC<PosterCardProps> = ({ index, poster }) => {
  const theme = posterThemes[poster.theme];

  return (
    <article
      className={cn(
        'relative flex h-60 flex-col justify-between overflow-hidden rounded-lg p-4',
        theme.card
      )}
    >
      <span
        aria-hidden="true"
        className={cn('absolute -top-12 -right-12 size-36 rounded-full', theme.orb)}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute right-4 bottom-3 text-5xl leading-none font-semibold tracking-tight opacity-10',
          theme.number
        )}
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="relative flex items-center justify-between gap-3 text-[11px] leading-4 font-medium">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className={cn('size-1.5 rounded-full', theme.accent)} />
          <span className={theme.meta}>{poster.eyebrow}</span>
        </span>
        <time className={theme.meta}>{poster.date}</time>
      </div>
      <div className="relative max-w-[78%]">
        <h3 className="m-0 text-xl leading-7 font-semibold tracking-tight">{poster.title}</h3>
        <p className={cn('m-0 mt-1 text-xs leading-5', theme.copy)}>{poster.description}</p>
      </div>
    </article>
  );
};

export const ForumPosterGallery: React.FC = () => {
  const [api, setApi] = React.useState<CarouselApi>();
  const [inView, setInView] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const sectionRef = React.useRef<HTMLElement>(null);
  const subscribeSelection = React.useCallback(
    (onStoreChange: () => void) => {
      if (!api) return () => {};
      api.on('select', onStoreChange);
      api.on('reInit', onStoreChange);
      return () => {
        api.off('select', onStoreChange);
        api.off('reInit', onStoreChange);
      };
    },
    [api]
  );
  const activeIndex = React.useSyncExternalStore(
    subscribeSelection,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0
  );

  React.useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!api || paused || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) api.scrollNext();
    }, AUTO_PLAY_INTERVAL);

    return () => window.clearInterval(timer);
  }, [api, inView, paused]);

  return (
    <section
      ref={sectionRef}
      aria-label="精选海报"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Carousel
        opts={{ loop: true }}
        setApi={setApi}
        aria-label="精选海报轮播"
        className="overflow-hidden rounded-lg"
      >
        <CarouselContent>
          {forumPosters.map((poster, index) => (
            <CarouselItem key={poster.id}>
              <PosterCard index={index} poster={poster} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <fieldset className="mt-1 flex min-w-0 items-center justify-center border-0 p-0">
        <legend className="sr-only">海报轮播进度</legend>
        {forumPosters.map((poster, index) => {
          const active = index === activeIndex;

          return (
            <button
              key={poster.id}
              type="button"
              aria-label={`第 ${index + 1} 张海报：${poster.title}`}
              aria-current={active ? 'true' : undefined}
              onClick={() => api?.scrollTo(index)}
              className="group flex h-5 items-center justify-center px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'block h-1.5 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none',
                  active
                    ? 'w-5 bg-foreground'
                    : 'w-1.5 bg-muted-foreground/35 group-hover:bg-muted-foreground/60'
                )}
              />
            </button>
          );
        })}
      </fieldset>
    </section>
  );
};
