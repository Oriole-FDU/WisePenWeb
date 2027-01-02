export type MediaKind = 'image' | 'video' | 'file';
export type MediaMode = 'edit' | 'preview';

export interface MediaItem {
  id: string;
  name: string;
  type: string;
  size: number;
  kind: MediaKind;
  previewUrl?: string | null;
}

const IMAGE_EXTENSION_PATTERN = /\.(?:avif|bmp|gif|heic|jpe?g|png|svg|webp)$/i;
const VIDEO_EXTENSION_PATTERN = /\.(?:m4v|mov|mp4|ogv|webm)$/i;
let mediaSequence = 0;

export function createMediaId(): string {
  mediaSequence += 1;
  return `media-${Date.now()}-${mediaSequence}`;
}

export function getMediaKind(name: string, type: string): MediaKind {
  if (type.startsWith('image/') || IMAGE_EXTENSION_PATTERN.test(name)) return 'image';
  if (type.startsWith('video/') || VIDEO_EXTENSION_PATTERN.test(name)) return 'video';
  return 'file';
}
