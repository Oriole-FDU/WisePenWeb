import * as React from 'react';
import { useLocation, useNavigate } from 'react-router';

interface RouteHistoryState {
  idx?: unknown;
}

function hasInAppHistory(locationKey: string): boolean {
  if (typeof window === 'undefined') return locationKey !== 'default';

  const historyIndex = (window.history.state as RouteHistoryState | null)?.idx;
  // React Router 会在浏览器历史条目中维护 idx；只有大于 0 才能确认上一条仍在应用内。
  if (typeof historyIndex === 'number') return historyIndex > 0;
  return locationKey !== 'default';
}

export function useBackNavigation(fallbackTo: string): () => void {
  const location = useLocation();
  const navigate = useNavigate();

  return React.useCallback(() => {
    if (hasInAppHistory(location.key)) {
      void navigate(-1);
      return;
    }

    // 直达或刷新后的首条记录没有应用内上一页，使用业务父级替换当前记录。
    void navigate(fallbackTo, { replace: true });
  }, [fallbackTo, location.key, navigate]);
}
