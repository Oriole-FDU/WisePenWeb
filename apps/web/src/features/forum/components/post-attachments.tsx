import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@wisepen/base-components/components/attachment';
import { Button } from '@wisepen/base-components/components/button';
import { Spinner } from '@wisepen/base-components/components/spinner';
import {
  FileText,
  Image as ImageIcon,
  ImagePlus,
  Paperclip,
  RotateCw,
  X,
} from 'lucide-react';
import * as React from 'react';

import {
  createAttachmentId,
  formatAttachmentType,
  formatFileSize,
  getAttachmentKind,
  type PostAttachment,
} from '../forum-attachments';

type AttachmentStatus = 'uploading' | 'success' | 'failed' | 'needs-reselect';

interface RuntimeAttachment extends PostAttachment {
  status: AttachmentStatus;
  previewUrl: string | null;
  attempts: number;
}

interface PostAttachmentsProps {
  initialAttachments?: PostAttachment[];
  onChange: (attachments: PostAttachment[]) => void;
}

const LOCAL_UPLOAD_DURATION = 700;
// 原型阶段无后端：文件名包含 fail、error 或“失败”时首次上传模拟失败，重试后成功。
const LOCAL_FAILURE_NAME_PATTERN = /(?:fail|error|失败)/i;

function toAttachmentMetadata(items: RuntimeAttachment[]): PostAttachment[] {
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

function getAttachmentState(
  status: AttachmentStatus,
): 'uploading' | 'done' | 'error' | 'idle' {
  if (status === 'uploading') return 'uploading';
  if (status === 'failed') return 'error';
  if (status === 'needs-reselect') return 'idle';
  return 'done';
}

function getStatusLabel(status: AttachmentStatus): string {
  if (status === 'uploading') return '上传中';
  if (status === 'success') return '已上传';
  if (status === 'failed') return '上传失败';
  return '';
}

export const PostAttachments: React.FC<PostAttachmentsProps> = ({
  initialAttachments = [],
  onChange,
}) => {
  const [items, setItems] = React.useState<RuntimeAttachment[]>(() =>
    initialAttachments.map((attachment) => ({
      ...attachment,
      status: attachment.kind === 'image' ? 'needs-reselect' : 'success',
      previewUrl: null,
      attempts: 0,
    })),
  );
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const reselectInputRef = React.useRef<HTMLInputElement>(null);
  const reselectIdRef = React.useRef<string | null>(null);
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
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, status: shouldFail ? 'failed' : 'success' }
            : item,
        ),
      );
    }, LOCAL_UPLOAD_DURATION);
    uploadTimersRef.current.set(id, timer);
  }

  function buildRuntimeAttachment(file: File, id = createAttachmentId()): RuntimeAttachment {
    const kind = getAttachmentKind(file.name, file.type);
    const previewUrl = kind === 'image' ? createPreviewUrl(file) : null;
    if (previewUrl) objectUrlsRef.current.set(id, previewUrl);

    return {
      id,
      name: file.name,
      type: file.type,
      size: file.size,
      kind,
      status: 'uploading',
      previewUrl,
      attempts: 1,
    };
  }

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const additions = Array.from(files).map((file) => buildRuntimeAttachment(file));
    const next = [...items, ...additions];
    setItems(next);
    onChange(toAttachmentMetadata(next));
    for (const attachment of additions) {
      startLocalUpload(attachment.id, attachment.name, attachment.attempts);
    }
  }

  function openPicker(input: HTMLInputElement | null, replaceId: string | null = null) {
    if (!input) return;
    reselectIdRef.current = replaceId;
    input.value = '';
    input.click();
  }

  function handleFileInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    addFiles(input.files);
    input.value = '';
  }

  function handleReselectChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0] ?? null;
    input.value = '';

    const targetId = reselectIdRef.current;
    reselectIdRef.current = null;
    if (!file || !targetId) return;

    const currentItem = items.find((item) => item.id === targetId);
    if (!currentItem) return;

    clearUploadTimer(targetId);
    releaseObjectUrl(targetId, currentItem.previewUrl);
    const replacement = buildRuntimeAttachment(file, targetId);
    const next = items.map((item) => (item.id === targetId ? replacement : item));
    setItems(next);
    onChange(toAttachmentMetadata(next));
    startLocalUpload(replacement.id, replacement.name, replacement.attempts);
  }

  function removeAttachment(item: RuntimeAttachment) {
    clearUploadTimer(item.id);
    releaseObjectUrl(item.id, item.previewUrl);
    const next = items.filter((current) => current.id !== item.id);
    setItems(next);
    onChange(toAttachmentMetadata(next));
  }

  function retryAttachment(item: RuntimeAttachment) {
    const attempt = item.attempts + 1;
    setItems((current) =>
      current.map((attachment) =>
        attachment.id === item.id
          ? { ...attachment, status: 'uploading', attempts: attempt }
          : attachment,
      ),
    );
    startLocalUpload(item.id, item.name, attempt);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => openPicker(imageInputRef.current)}
        >
          <ImagePlus aria-hidden="true" />
          图片
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => openPicker(fileInputRef.current)}
        >
          <Paperclip aria-hidden="true" />
          文件
        </Button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileInputChange}
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileInputChange}
        />
        <input
          ref={reselectInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleReselectChange}
        />
      </div>

      {items.length > 0 && (
        <ul aria-label="附件列表" className="m-0 flex list-none flex-col gap-2 p-0">
          {items.map((item) => {
            const metadata = `${formatAttachmentType(item)} · ${formatFileSize(item.size)}`;
            const statusLabel = getStatusLabel(item.status);
            const previewUrl = item.previewUrl;
            const hasPreview = item.kind === 'image' && Boolean(previewUrl);

            return (
              <li key={item.id}>
                <Attachment state={getAttachmentState(item.status)} size="sm" className="w-full">
                  <AttachmentMedia variant={hasPreview ? 'image' : 'icon'}>
                    {hasPreview ? (
                      <img src={previewUrl ?? undefined} alt="" />
                    ) : item.status === 'uploading' ? (
                      <Spinner aria-hidden="true" />
                    ) : item.kind === 'image' ? (
                      <ImageIcon aria-hidden="true" />
                    ) : (
                      <FileText aria-hidden="true" />
                    )}
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle title={item.name}>{item.name}</AttachmentTitle>
                    <AttachmentDescription aria-live="polite">
                      {metadata}
                      {statusLabel ? ` · ${statusLabel}` : ''}
                    </AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    {item.status === 'failed' && (
                      <AttachmentAction
                        type="button"
                        size="xs"
                        aria-label={`重试上传 ${item.name}`}
                        onClick={() => retryAttachment(item)}
                      >
                        <RotateCw aria-hidden="true" />
                        重试
                      </AttachmentAction>
                    )}
                    {item.status === 'needs-reselect' && (
                      <AttachmentAction
                        type="button"
                        size="xs"
                        aria-label={`重新选择 ${item.name}`}
                        onClick={() => openPicker(reselectInputRef.current, item.id)}
                      >
                        <RotateCw aria-hidden="true" />
                        重新选择
                      </AttachmentAction>
                    )}
                    <AttachmentAction
                      type="button"
                      aria-label={`移除 ${item.name}`}
                      title="移除"
                      onClick={() => removeAttachment(item)}
                    >
                      <X aria-hidden="true" />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
