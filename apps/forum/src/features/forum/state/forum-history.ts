const RECENT_VIEWS_KEY = 'wisepen:forum:recent-views';
const RECENT_VIEWS_LIMIT = 20;

export interface RecentPostView {
  postId: string;
  viewedAt: string;
}

function isRecentPostView(value: unknown): value is RecentPostView {
  return (
    value !== null &&
    typeof value === 'object' &&
    'postId' in value &&
    typeof value.postId === 'string' &&
    'viewedAt' in value &&
    typeof value.viewedAt === 'string'
  );
}

function writeRecentPostViews(views: RecentPostView[]) {
  try {
    window.localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(views));
  } catch {
    // 本地存储不可用时仅忽略本次浏览记录。
  }
}

export function readRecentPostViews(): RecentPostView[] {
  try {
    const raw = window.localStorage.getItem(RECENT_VIEWS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isRecentPostView)
      .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt))
      .slice(0, RECENT_VIEWS_LIMIT);
  } catch {
    return [];
  }
}

export function recordPostView(postId: string): RecentPostView[] {
  const next = [
    { postId, viewedAt: new Date().toISOString() },
    ...readRecentPostViews().filter((view) => view.postId !== postId),
  ].slice(0, RECENT_VIEWS_LIMIT);
  writeRecentPostViews(next);
  return next;
}

export function clearRecentPostViews() {
  try {
    window.localStorage.removeItem(RECENT_VIEWS_KEY);
  } catch {
    // 本地存储不可用时无需额外处理。
  }
}

export function formatViewedAt(viewedAt: string): string {
  const date = new Date(viewedAt);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}
