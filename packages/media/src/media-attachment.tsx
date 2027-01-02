import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
} from '@wisepen/base-components/components/attachment';
import { Spinner } from '@wisepen/base-components/components/spinner';
import { cn } from 'cn';
import { FileText, Image as ImageIcon, Play, RotateCw, Trash2, Video } from 'lucide-react';
import type * as React from 'react';

import type { MediaItem } from './media-item';

export type MediaAttachmentStatus = 'uploading' | 'success' | 'failed' | 'needs-reselect';

export interface MediaAttachmentCardProps {
  item: MediaItem;
  index: number;
  status?: MediaAttachmentStatus;
  dragging?: boolean;
  interactive?: boolean;
  sortable?: boolean;
  className?: string;
  onOpen?: (item: MediaItem) => void;
  onRemove?: (item: MediaItem) => void;
  onRetry?: (item: MediaItem) => void;
  onReselect?: (item: MediaItem) => void;
}

interface MediaThumbnailProps {
  item: MediaItem;
}

function getAttachmentState(
  status: MediaAttachmentStatus
): 'uploading' | 'done' | 'error' | 'idle' {
  if (status === 'uploading') return 'uploading';
  if (status === 'failed') return 'error';
  if (status === 'needs-reselect') return 'idle';
  return 'done';
}

function getStatusLabel(status: MediaAttachmentStatus): string {
  if (status === 'uploading') return '上传中';
  if (status === 'failed') return '上传失败';
  return '';
}

function formatOrder(index: number): string {
  return String(index + 1);
}

function stopSortableActivation(event: React.SyntheticEvent) {
  event.stopPropagation();
}

const MediaThumbnail: React.FC<MediaThumbnailProps> = ({ item }) => {
  const hasPreview = item.kind !== 'file' && Boolean(item.previewUrl);

  if (item.kind === 'image' && hasPreview) {
    return (
      <img
        src={item.previewUrl ?? undefined}
        alt=""
        draggable={false}
        className="size-full object-cover"
      />
    );
  }

  if (item.kind === 'video' && hasPreview) {
    return (
      <>
        <video
          src={item.previewUrl ?? undefined}
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          draggable={false}
          className="size-full object-cover"
        />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10">
          <span className="flex size-8 items-center justify-center rounded-full bg-black/65 text-white">
            <Play aria-hidden="true" className="size-4 fill-current" />
          </span>
        </span>
      </>
    );
  }

  return (
    <span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
      {item.kind === 'image' ? (
        <ImageIcon aria-hidden="true" className="size-7" />
      ) : item.kind === 'video' ? (
        <Video aria-hidden="true" className="size-7" />
      ) : (
        <FileText aria-hidden="true" className="size-7" />
      )}
    </span>
  );
};

export const MediaAttachmentCard: React.FC<MediaAttachmentCardProps> = ({
  item,
  index,
  status = 'success',
  dragging = false,
  interactive = true,
  sortable = false,
  className,
  onOpen,
  onRemove,
  onRetry,
  onReselect,
}) => {
  const statusLabel = getStatusLabel(status);
  const hasActions =
    interactive &&
    ((status === 'failed' && onRetry) || (status === 'needs-reselect' && onReselect) || onRemove);
  const media = (
    <>
      <MediaThumbnail item={item} />
      {statusLabel && (
        <output
          aria-live="polite"
          className="absolute inset-0 z-10 flex items-center justify-center gap-1.5 bg-background/72 text-xs font-medium text-foreground backdrop-blur-[1px]"
        >
          {status === 'uploading' && <Spinner aria-hidden="true" className="size-3.5" />}
          {statusLabel}
        </output>
      )}
    </>
  );

  return (
    <Attachment
      state={getAttachmentState(status)}
      size="sm"
      orientation="vertical"
      aria-label={`${index + 1}. ${item.name}`}
      className={cn(
        'w-full gap-0 overflow-hidden rounded-[10px] border bg-card p-0 select-none',
        sortable && 'touch-manipulation',
        dragging && 'invisible',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 z-20 inline-flex size-7 items-center justify-center rounded-md bg-neutral-950/60 text-xs leading-none font-medium text-white"
      >
        <span className="translate-x-px">{formatOrder(index)}</span>
      </span>
      {hasActions && (
        <AttachmentActions className="gap-1">
          {status === 'failed' && onRetry && (
            <AttachmentAction
              type="button"
              variant="outline"
              className="size-7 rounded-md text-muted-foreground hover:text-foreground [&_svg]:size-4"
              aria-label={`重试上传 ${item.name}`}
              onMouseDown={stopSortableActivation}
              onTouchStart={stopSortableActivation}
              onKeyDown={stopSortableActivation}
              onClick={() => onRetry(item)}
            >
              <RotateCw aria-hidden="true" />
            </AttachmentAction>
          )}
          {status === 'needs-reselect' && onReselect && (
            <AttachmentAction
              type="button"
              variant="outline"
              className="size-7 rounded-md text-muted-foreground hover:text-foreground [&_svg]:size-4"
              aria-label={`重新选择 ${item.name}`}
              onMouseDown={stopSortableActivation}
              onTouchStart={stopSortableActivation}
              onKeyDown={stopSortableActivation}
              onClick={() => onReselect(item)}
            >
              <RotateCw aria-hidden="true" />
            </AttachmentAction>
          )}
          {onRemove && (
            <AttachmentAction
              type="button"
              variant="ghost"
              className="pointer-events-none size-7 rounded-md bg-neutral-950/60 text-destructive opacity-0 transition-opacity duration-150 group-hover/attachment:pointer-events-auto group-hover/attachment:opacity-100 hover:bg-neutral-950/75 hover:text-destructive focus-visible:pointer-events-auto focus-visible:opacity-100 motion-reduce:transition-none [&_svg]:size-4"
              aria-label={`删除 ${item.name}`}
              onMouseDown={stopSortableActivation}
              onTouchStart={stopSortableActivation}
              onKeyDown={stopSortableActivation}
              onClick={() => onRemove(item)}
            >
              <Trash2 aria-hidden="true" />
            </AttachmentAction>
          )}
        </AttachmentActions>
      )}
      {onOpen ? (
        <button
          type="button"
          aria-label={`全屏查看 ${item.name}`}
          className="relative block aspect-video w-full cursor-zoom-in overflow-hidden bg-neutral-100 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          onClick={() => onOpen(item)}
        >
          {media}
        </button>
      ) : (
        <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">{media}</div>
      )}
    </Attachment>
  );
};
