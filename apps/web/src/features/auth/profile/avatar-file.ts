export const AVATAR_ACCEPT = 'image/*';
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export function validateAvatarFile(file: File): string | undefined {
  if (!file.type.startsWith('image/')) {
    return '请选择图片文件';
  }

  if (file.size > AVATAR_MAX_BYTES) {
    return '图片不能超过 2MB';
  }

  return undefined;
}

export function readAvatarAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.addEventListener('load', () => {
      const result = reader.result;
      if (typeof result === 'string' && result.startsWith('data:image/')) {
        resolve(result);
        return;
      }

      reject(new Error('图片读取失败'));
    });
    reader.addEventListener('error', () => {
      reject(reader.error ?? new Error('图片读取失败'));
    });
    reader.readAsDataURL(file);
  });
}
