const pad = (value: number) => String(value).padStart(2, '0');
const sevenDays = 7 * 24 * 60 * 60 * 1000;

const relativeFormat = {
  'zh-CN': new Intl.RelativeTimeFormat('zh-CN', { numeric: 'auto' }),
  'en-US': new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' }),
};

export function formatNotificationTime(timestamp: number, locale: keyof typeof relativeFormat) {
  const date = new Date(timestamp);
  const absolute = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  const diff = timestamp - Date.now();
  if (Math.abs(diff) >= sevenDays) return { absolute, relative: absolute };

  const seconds = Math.round(diff / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);
  const format = relativeFormat[locale];
  if (Math.abs(seconds) < 60) return { absolute, relative: format.format(seconds, 'second') };
  if (Math.abs(minutes) < 60) return { absolute, relative: format.format(minutes, 'minute') };
  if (Math.abs(hours) < 24) return { absolute, relative: format.format(hours, 'hour') };
  return { absolute, relative: format.format(days, 'day') };
}
