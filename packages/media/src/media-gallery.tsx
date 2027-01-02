import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@wisepen/base-components/components/carousel';
import { FieldTitle } from '@wisepen/base-components/components/field';
import { createToastManager, Toaster } from '@wisepen/base-components/components/toast';
import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@wisepen/base-components/components/tooltip';
import { cn } from 'cn';
import { Image as ImageIcon, ImagePlus, Info, Video } from 'lucide-react';
import * as React from 'react';

import { MediaAttachmentCard, type MediaAttachmentStatus } from './media-attachment';
import { createMediaId, getMediaKind, type MediaItem, type MediaMode } from './media-item';
import { MediaLightbox } from './media-lightbox';

interface RuntimeMediaItem extends MediaItem {
  previewUrl: string | null;
  status: MediaAttachmentStatus;
  attempts: number;
}

interface SortableGalleryItemProps {
  disabled: boolean;
  index: number;
  item: RuntimeMediaItem;
  onOpen: (item: RuntimeMediaItem) => void;
  onRemove: (item: RuntimeMediaItem) => void;
  onReselect: (item: RuntimeMediaItem) => void;
  onRetry: (item: RuntimeMediaItem) => void;
}

interface GalleryDragPreviewProps {
  index: number;
  item: RuntimeMediaItem;
}

export interface MediaGalleryProps {
  initialItems?: MediaItem[];
  onChange?: (items: MediaItem[]) => void;
  maxItems?: number;
  defaultMode?: MediaMode;
}

const LOCAL_UPLOAD_DURATION = 700;
// 原型阶段无后端：文件名包含 fail、error 或“失败”时首次上传模拟失败，重试后成功。
const LOCAL_FAILURE_NAME_PATTERN = /(?:fail|error|失败)/i;

function toMediaItems(items: RuntimeMediaItem[]): MediaItem[] {
  return items.map(({ id, name, type, size, kind }) => ({ id, name, type, size, kind }));
}

function createPreviewUrl(file: File): string | null {
  if (typeof URL.createObjectURL !== 'function') return null;
  try {
    return URL.createObjectURL(file);
  } catch {
    return null;
  }
}

function getMediaLabel(count: number): string {
  return `已添加 ${count} 个图片或视频`;
}

function getInitialStatus(item: MediaItem): MediaAttachmentStatus {
  if (item.kind === 'file') return 'success';
  return item.previewUrl ? 'success' : 'needs-reselect';
}

const SortableGalleryItem: React.FC<SortableGalleryItemProps> = ({
  disabled,
  index,
  item,
  onOpen,
  onRemove,
  onReselect,
  onRetry,
}) => {
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
    disabled,
  });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...(disabled ? {} : attributes)}
      {...(disabled ? {} : listeners)}
      className={cn(
        'relative min-w-0 rounded-[10px] outline-none',
        disabled
          ? ''
          : 'cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2'
      )}
    >
      <MediaAttachmentCard
        item={item}
        index={index}
        status={item.status}
        dragging={isDragging}
        sortable={!disabled}
        onOpen={() => onOpen(item)}
        onRemove={() => onRemove(item)}
        onReselect={() => onReselect(item)}
        onRetry={() => onRetry(item)}
      />
      {isDragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px] border border-dashed bg-neutral-50/60"
        >
          <span className="aspect-video w-full" />
        </div>
      )}
    </li>
  );
};

const GalleryDragPreview: React.FC<GalleryDragPreviewProps> = ({ index, item }) => (
  <MediaAttachmentCard
    item={item}
    index={index}
    status={item.status}
    interactive={false}
    sortable
    className="scale-[1.02] shadow-[0_16px_40px_rgba(0,0,0,0.18)] ring-1 ring-foreground/10"
  />
);

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  initialItems = [],
  onChange,
  maxItems = 9,
  defaultMode = 'edit',
}) => {
  const headingId = React.useId();
  const toastManager = React.useMemo(() => createToastManager(), []);
  const limit = Number.isFinite(maxItems) ? Math.max(1, Math.floor(maxItems)) : 9;
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const [items, setItems] = React.useState<RuntimeMediaItem[]>(() =>
    initialItems.slice(0, limit).map((item) => ({
      ...item,
      previewUrl: item.previewUrl ?? null,
      status: getInitialStatus(item),
      attempts: 0,
    }))
  );
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
  const [mode, setMode] = React.useState<MediaMode>(() =>
    initialItems.length > 0 ? defaultMode : 'edit'
  );
  const itemsRef = React.useRef(items);
  const ignoreOpenUntilRef = React.useRef(0);
  const mediaInputRef = React.useRef<HTMLInputElement>(null);
  const replaceIdRef = React.useRef<string | null>(null);
  const objectUrlsRef = React.useRef(new Map<string, string>());
  const uploadTimersRef = React.useRef(new Map<string, number>());

  React.useEffect(() => {
    const objectUrls = objectUrlsRef.current;
    const uploadTimers = uploadTimersRef.current;

    return () => {
      for (const timer of uploadTimers.values()) window.clearTimeout(timer);
      uploadTimers.clear();

      if (typeof URL.revokeObjectURL === 'function') {
        for (const url of objectUrls.values()) URL.revokeObjectURL(url);
      }
      objectUrls.clear();
    };
  }, []);

  function commitItems(nextItems: RuntimeMediaItem[], notify = true) {
    itemsRef.current = nextItems;
    setItems(nextItems);
    if (notify) onChange?.(toMediaItems(nextItems));
  }

  function showLimitToast() {
    toastManager.add({
      id: 'media-gallery-limit',
      title: `最多添加 ${limit} 个图片或视频`,
      type: 'warning',
      timeout: 4000,
    });
  }

  function openLightbox(index: number) {
    if (Date.now() < ignoreOpenUntilRef.current) return;
    if (index < 0 || index >= itemsRef.current.length) return;
    setLightboxIndex(index);
  }

  function openLightboxByItemId(itemId: string) {
    const index = itemsRef.current.findIndex((item) => item.id === itemId);
    if (index >= 0) openLightbox(index);
  }

  function clearUploadTimer(id: string) {
    const timer = uploadTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      uploadTimersRef.current.delete(id);
    }
  }

  function releaseObjectUrl(id: string, url: string | null) {
    if (url && typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
    objectUrlsRef.current.delete(id);
  }

  function startLocalUpload(id: string, fileName: string, attempt: number) {
    clearUploadTimer(id);
    const timer = window.setTimeout(() => {
      uploadTimersRef.current.delete(id);
      const shouldFail = attempt === 1 && LOCAL_FAILURE_NAME_PATTERN.test(fileName);
      setItems((current) => {
        const next = current.map((item): RuntimeMediaItem =>
          item.id === id
            ? {
                ...item,
                status: shouldFail ? ('failed' as const) : ('success' as const),
              }
            : item
        );
        itemsRef.current = next;
        return next;
      });
    }, LOCAL_UPLOAD_DURATION);
    uploadTimersRef.current.set(id, timer);
  }

  function buildRuntimeItem(file: File, id = createMediaId()): RuntimeMediaItem {
    const kind = getMediaKind(file.name, file.type);
    const previewUrl = kind === 'file' ? null : createPreviewUrl(file);
    if (previewUrl) objectUrlsRef.current.set(id, previewUrl);

    return {
      id,
      name: file.name,
      type: file.type,
      size: file.size,
      kind,
      previewUrl,
      status: 'uploading',
      attempts: 1,
    };
  }

  function addFiles(files: File[]) {
    const mediaFiles = files.filter((file) => getMediaKind(file.name, file.type) !== 'file');
    if (mediaFiles.length === 0) return;

    const currentItems = itemsRef.current;
    const remaining = limit - currentItems.length;
    if (remaining <= 0) {
      showLimitToast();
      return;
    }

    const acceptedFiles = mediaFiles.slice(0, remaining);
    if (mediaFiles.length > remaining) showLimitToast();
    const additions = acceptedFiles.map((file) => buildRuntimeItem(file));
    commitItems([...currentItems, ...additions]);
    setMode('edit');
    for (const attachment of additions) {
      startLocalUpload(attachment.id, attachment.name, attachment.attempts);
    }
  }

  function replaceAttachment(targetId: string, file: File) {
    const currentItems = itemsRef.current;
    const currentItem = currentItems.find((item) => item.id === targetId);
    if (!currentItem) return;

    clearUploadTimer(targetId);
    releaseObjectUrl(targetId, currentItem.previewUrl);
    const replacement = buildRuntimeItem(file, targetId);
    commitItems(currentItems.map((item) => (item.id === targetId ? replacement : item)));
    startLocalUpload(replacement.id, replacement.name, replacement.attempts);
  }

  function openPicker(replaceId: string | null = null) {
    const input = mediaInputRef.current;
    if (!input) return;
    replaceIdRef.current = replaceId;
    input.value = '';
    input.click();
  }

  function handleMediaInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    const replaceId = replaceIdRef.current;
    replaceIdRef.current = null;
    input.value = '';

    if (replaceId) {
      const replacementFile = files[0];
      if (replacementFile) replaceAttachment(replaceId, replacementFile);
      return;
    }
    addFiles(files);
  }

  function removeAttachment(item: RuntimeMediaItem) {
    clearUploadTimer(item.id);
    releaseObjectUrl(item.id, item.previewUrl);
    const next = itemsRef.current.filter((current) => current.id !== item.id);
    commitItems(next);
    if (next.length === 0) setMode('edit');
  }

  function retryAttachment(item: RuntimeMediaItem) {
    const attempt = item.attempts + 1;
    setItems((current) => {
      const next = current.map((attachment): RuntimeMediaItem =>
        attachment.id === item.id
          ? { ...attachment, status: 'uploading' as const, attempts: attempt }
          : attachment
      );
      itemsRef.current = next;
      return next;
    });
    startLocalUpload(item.id, item.name, attempt);
  }

  function handleModeChange(values: readonly string[]) {
    const [nextMode] = values;
    if (nextMode === 'edit' || nextMode === 'preview') {
      setActiveId(null);
      setLightboxIndex(null);
      setMode(nextMode);
    }
  }

  function handleDragStart(event: DragStartEvent) {
    ignoreOpenUntilRef.current = 0;
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    ignoreOpenUntilRef.current = Date.now() + 150;
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const currentItems = itemsRef.current;
    const oldIndex = currentItems.findIndex((item) => item.id === String(active.id));
    const newIndex = currentItems.findIndex((item) => item.id === String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    commitItems(arrayMove(currentItems, oldIndex, newIndex));
  }

  function handleDragCancel() {
    ignoreOpenUntilRef.current = Date.now() + 150;
    setActiveId(null);
  }

  const hasItems = items.length > 0;
  const reachLimit = items.length >= limit;
  const activeItem = activeId ? (items.find((item) => item.id === activeId) ?? null) : null;
  const activeIndex = activeItem ? items.findIndex((item) => item.id === activeItem.id) : -1;

  return (
    <fieldset aria-labelledby={headingId} className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <div className="flex min-h-5 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <FieldTitle id={headingId}>图片或视频</FieldTitle>
          <TooltipProvider delay={300}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label="拖拽图片或视频以排序"
                    className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  />
                }
              >
                <Info aria-hidden="true" className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={4}>
                拖拽图片或视频以排序
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <span
            aria-live="polite"
            className="text-xs tabular-nums text-muted-foreground"
            aria-label={getMediaLabel(items.length)}
          >
            {items.length} / {limit}
          </span>
        </div>
        {hasItems && (
          <ToggleGroup
            value={[mode]}
            onValueChange={handleModeChange}
            variant="outline"
            size="default"
            spacing={0}
            aria-label="图片或视频显示模式"
            className="shrink-0 overflow-hidden rounded-[4px] bg-neutral-100/70"
          >
            <ToggleGroupItem
              type="button"
              value="edit"
              aria-label="编辑图片或视频"
              className="rounded-r-none rounded-l-[4px] px-2.5 text-xs aria-pressed:bg-neutral-200/40 aria-pressed:text-foreground"
            >
              编辑
            </ToggleGroupItem>
            <ToggleGroupItem
              type="button"
              value="preview"
              aria-label="预览图片或视频"
              className="rounded-l-none rounded-r-[4px] px-2.5 text-xs aria-pressed:bg-neutral-200/40 aria-pressed:text-foreground"
            >
              预览
            </ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>

      <input
        ref={mediaInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleMediaInputChange}
      />

      {!hasItems ? (
        <ul aria-label="图片或视频空状态" className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          <li className="min-w-0">
            <button
              type="button"
              aria-label="选择图片或视频"
              onClick={() => openPicker()}
              className="group flex w-full flex-col overflow-hidden rounded-[10px] border border-dashed bg-neutral-50/50 text-muted-foreground transition-colors outline-none hover:border-border hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="flex aspect-video w-full items-center justify-center">
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground/70 transition-colors group-hover:bg-background">
                  <ImagePlus aria-hidden="true" className="size-4" />
                </span>
              </span>
            </button>
          </li>
        </ul>
      ) : mode === 'preview' ? (
        <Carousel
          opts={{ align: 'start', loop: items.length > 1 }}
          aria-label="图片或视频预览"
          className="group/media-preview overflow-hidden rounded-[10px] border bg-neutral-950"
        >
          <CarouselContent className="ml-0">
            {items.map((item, index) => (
              <CarouselItem key={item.id} className="pl-0">
                <div className="flex aspect-video w-full items-center justify-center overflow-hidden bg-neutral-950">
                  {item.kind === 'image' && item.previewUrl ? (
                    <button
                      type="button"
                      aria-label={`全屏查看 ${item.name}`}
                      className="flex size-full cursor-zoom-in items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      onClick={() => openLightbox(index)}
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        draggable={false}
                        className="size-full object-contain"
                      />
                    </button>
                  ) : item.kind === 'video' && item.previewUrl ? (
                    <video
                      src={item.previewUrl}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={item.name}
                      className="size-full object-contain"
                    >
                      <track kind="captions" />
                    </video>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-neutral-300">
                      {item.kind === 'video' ? (
                        <Video aria-hidden="true" className="size-8" />
                      ) : (
                        <ImageIcon aria-hidden="true" className="size-8" />
                      )}
                      <span className="max-w-64 truncate text-xs">{item.name}</span>
                    </div>
                  )}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            type="button"
            variant="secondary"
            size="icon"
            aria-label="上一张"
            className="pointer-events-none left-3 border-0 bg-black/55 text-white opacity-0 shadow-sm transition-opacity duration-150 hover:bg-black/75 hover:text-white group-focus-within/media-preview:pointer-events-auto group-focus-within/media-preview:opacity-100 group-hover/media-preview:pointer-events-auto group-hover/media-preview:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 motion-reduce:transition-none"
          />
          <CarouselNext
            type="button"
            variant="secondary"
            size="icon"
            aria-label="下一张"
            className="pointer-events-none right-3 border-0 bg-black/55 text-white opacity-0 shadow-sm transition-opacity duration-150 hover:bg-black/75 hover:text-white group-focus-within/media-preview:pointer-events-auto group-focus-within/media-preview:opacity-100 group-hover/media-preview:pointer-events-auto group-hover/media-preview:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 motion-reduce:transition-none"
          />
        </Carousel>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={items.map((item) => item.id)} strategy={rectSortingStrategy}>
            <ul aria-label="图片或视频列表" className="m-0 grid list-none grid-cols-3 gap-2 p-0">
              {items.map((item, index) => (
                <SortableGalleryItem
                  key={item.id}
                  item={item}
                  index={index}
                  disabled={items.length <= 1}
                  onOpen={(target) => openLightboxByItemId(target.id)}
                  onRemove={removeAttachment}
                  onReselect={(target) => openPicker(target.id)}
                  onRetry={retryAttachment}
                />
              ))}
              {!reachLimit && (
                <li className="min-w-0">
                  <button
                    type="button"
                    aria-label="添加图片或视频"
                    onClick={() => openPicker()}
                    className="group flex w-full flex-col overflow-hidden rounded-[10px] border border-dashed bg-neutral-50/50 text-muted-foreground transition-colors outline-none hover:border-border hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span className="flex aspect-video w-full items-center justify-center">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground/70 transition-colors group-hover:bg-background">
                        <ImagePlus aria-hidden="true" className="size-4" />
                      </span>
                    </span>
                  </button>
                </li>
              )}
            </ul>
          </SortableContext>
          <DragOverlay
            dropAnimation={{
              duration: 180,
              easing: 'cubic-bezier(0.2, 0, 0, 1)',
            }}
          >
            {activeItem ? (
              <GalleryDragPreview item={activeItem} index={Math.max(activeIndex, 0)} />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <Toaster toastManager={toastManager} />
      <MediaLightbox
        items={items}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </fieldset>
  );
};
