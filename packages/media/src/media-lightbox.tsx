import { Button } from '@wisepen/base-components/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@wisepen/base-components/components/dialog';
import { ChevronLeft, ChevronRight, FileText, Image as ImageIcon, Video, X } from 'lucide-react';
import type * as React from 'react';

import type { MediaItem } from './media-item';

export interface MediaLightboxProps {
  items: MediaItem[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export const MediaLightbox: React.FC<MediaLightboxProps> = ({
  items,
  index,
  onClose,
  onIndexChange,
}) => {
  const isOpen = index !== null && index >= 0 && index < items.length;
  const activeIndex = isOpen ? index : null;
  const currentItem = activeIndex !== null ? items[activeIndex] : null;
  const hasMultipleItems = items.length > 1;

  if (!isOpen || activeIndex === null || !currentItem) return null;
  const openIndex = activeIndex;

  function goToOffset(offset: number) {
    onIndexChange((openIndex + offset + items.length) % items.length);
  }

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/50 supports-backdrop-filter:backdrop-blur-none"
        className="fixed top-0 right-0 bottom-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 items-center justify-center gap-0 rounded-none border-0 bg-transparent p-0 text-white ring-0 outline-none sm:max-w-none"
        onKeyDown={(event) => {
          if (event.target instanceof HTMLVideoElement) return;
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            goToOffset(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            goToOffset(1);
          }
        }}
      >
        <DialogTitle className="sr-only">全屏媒体预览</DialogTitle>
        <DialogDescription className="sr-only">
          使用左右方向键切换媒体，按 Escape 关闭。
        </DialogDescription>

        <DialogClose
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              aria-label="关闭全屏预览"
              className="absolute top-4 right-4 z-30 rounded-full bg-black/55 text-white hover:bg-black/80 hover:text-white"
            />
          }
        >
          <X aria-hidden="true" className="size-5" />
        </DialogClose>

        {hasMultipleItems && (
          <>
            <div className="absolute top-1/2 left-4 z-30 -translate-y-1/2">
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="上一张"
                className="rounded-full bg-black/55 text-white hover:bg-black/80 hover:text-white"
                onClick={() => goToOffset(-1)}
              >
                <ChevronLeft aria-hidden="true" className="size-6" />
              </Button>
            </div>
            <div className="absolute top-1/2 right-4 z-30 -translate-y-1/2">
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="下一张"
                className="rounded-full bg-black/55 text-white hover:bg-black/80 hover:text-white"
                onClick={() => goToOffset(1)}
              >
                <ChevronRight aria-hidden="true" className="size-6" />
              </Button>
            </div>
          </>
        )}

        <div className="flex size-full min-h-0 min-w-0 items-center justify-center p-14">
          {currentItem.kind === 'image' && currentItem.previewUrl ? (
            <img
              key={currentItem.id}
              src={currentItem.previewUrl}
              alt={currentItem.name}
              draggable={false}
              className="max-h-full max-w-full object-contain select-none"
            />
          ) : currentItem.kind === 'video' && currentItem.previewUrl ? (
            <video
              key={currentItem.id}
              src={currentItem.previewUrl}
              controls
              playsInline
              preload="metadata"
              aria-label={currentItem.name}
              className="max-h-full max-w-full object-contain"
            >
              <track kind="captions" />
            </video>
          ) : (
            <div className="flex flex-col items-center gap-3 text-neutral-400">
              {currentItem.kind === 'video' ? (
                <Video aria-hidden="true" className="size-12" />
              ) : currentItem.kind === 'image' ? (
                <ImageIcon aria-hidden="true" className="size-12" />
              ) : (
                <FileText aria-hidden="true" className="size-12" />
              )}
              <span className="max-w-80 truncate text-sm">{currentItem.name}</span>
            </div>
          )}
        </div>

        <span aria-live="polite" className="sr-only">
          第 {openIndex + 1} 张，共 {items.length} 张
        </span>
      </DialogContent>
    </Dialog>
  );
};
