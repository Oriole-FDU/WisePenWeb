export type PostAttachmentKind = 'image' | 'file';

export interface PostAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  kind: PostAttachmentKind;
}

const IMAGE_EXTENSION_PATTERN = /\.(?:avif|bmp|gif|heic|jpe?g|png|svg|webp)$/i;
let attachmentSequence = 0;

export function createAttachmentId(): string {
  attachmentSequence += 1;
  return `attachment-${Date.now()}-${attachmentSequence}`;
}

export function getAttachmentKind(name: string, type: string): PostAttachmentKind {
  return type.startsWith('image/') || IMAGE_EXTENSION_PATTERN.test(name) ? 'image' : 'file';
}

export function parsePostAttachment(value: unknown): PostAttachment | null {
  if (value === null || typeof value !== 'object') return null;

  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.id !== 'string' ||
    !candidate.id ||
    typeof candidate.name !== 'string' ||
    !candidate.name ||
    typeof candidate.type !== 'string' ||
    typeof candidate.size !== 'number' ||
    !Number.isFinite(candidate.size) ||
    candidate.size < 0
  ) {
    return null;
  }

  const kind =
    candidate.kind === 'image' || candidate.kind === 'file'
      ? candidate.kind
      : getAttachmentKind(candidate.name, candidate.type);

  return {
    id: candidate.id,
    name: candidate.name,
    type: candidate.type,
    size: candidate.size,
    kind,
  };
}

export function parsePostAttachments(value: unknown): PostAttachment[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(parsePostAttachment)
    .filter((attachment): attachment is PostAttachment => attachment !== null);
}

export function formatAttachmentType(attachment: Pick<PostAttachment, 'name' | 'type'>): string {
  const dotIndex = attachment.name.lastIndexOf('.');
  if (dotIndex > 0 && dotIndex < attachment.name.length - 1) {
    const extension = attachment.name.slice(dotIndex + 1).toUpperCase();
    if (extension.length <= 8) return extension;
  }

  const mimeType = attachment.type.trim();
  if (!mimeType) return '文件';
  const subtype = mimeType.split('/')[1]?.split('+')[0]?.replace(/^x-/, '');
  return subtype ? subtype.toUpperCase() : '文件';
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${Math.round(bytes)} B`;

  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const digits = value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unitIndex]}`;
}
