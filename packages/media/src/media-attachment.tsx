import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
} from '@wisepen/base-components/components/attachment';
import { Spinner } from '@wisepen/base-components/components/spinner';
import { cn } from 'cn';
import {
  FileText,
  GripVertical,
  Image as ImageIcon,
  Play,
  RotateCw,
  Trash2,
  Video,
} from 'lucide-react';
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
  onRemove,
  onRetry,
  onReselect,
}) => {
  const statusLabel = getStatusLabel(status);
  const hasActions =
    interactive &&
    ((status === 'failed' && onRetry) || (status === 'needs-reselect' && onReselect) || onRemove);

  return (
    <Attachment
      state={getAttachmentState(status)}
      size="sm"
      orientation="vertical"
      aria-label={`${index + 1}. ${item.name}`}
      title={sortable ? '拖动调整顺序' : undefined}
      className={cn(
        'w-full gap-0 overflow-hidden rounded-[10px] border bg-card p-0 select-none',
        sortable && 'touch-manipulation',
        dragging && 'invisible',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 z-20 inline-flex h-5 items-center justify-center gap-1 rounded-md bg-neutral-950/60 px-1.5 text-[11px] leading-none font-medium text-white"
      >
        {sortable && <GripVertical aria-hidden="true" className="size-3 text-white/70" />}
        <span className="flex h-5 items-center tabular-nums leading-none">
          {formatOrder(index)}
        </span>
      </span>
      {hasActions && (
        <AttachmentActions className="top-2 right-2 gap-1">
          {status === 'failed' && onRetry && (
            <AttachmentAction
              type="button"
              size="xs"
              className="bg-background/85 text-muted-foreground hover:bg-background hover:text-foreground"
              aria-label={`重试上传 ${item.name}`}
              title="重试"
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
              size="xs"
              className="bg-background/85 text-muted-foreground hover:bg-background hover:text-foreground"
              aria-label={`重新选择 ${item.name}`}
              title="重新选择"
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
              size="xs"
              variant="destructive"
              className="shadow-none backdrop-blur-sm"
              aria-label={`删除 ${item.name}`}
              title="删除"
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
      <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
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
      </div>
      <span className="flex h-8 w-full min-w-0 items-center border-t border-border px-2">
        <span
          title={item.name}
          className="block min-w-0 truncate text-xs font-medium text-foreground"
        >
          {item.name}
        </span>
      </span>
    </Attachment>
  );
};
