import { useSessionScope } from '@wisepen/auth';
import type * as React from 'react';
import { useNavigate, useParams } from 'react-router';

import { NotificationsPage } from '@/features/notifications';

import { NOTIFICATIONS_PATH } from './paths';

export const NotificationsRoute: React.FC = () => {
  const scope = useSessionScope();
  const { messageId } = useParams<{ messageId: string }>();
  const navigate = useNavigate();
  if (scope === undefined) return null;

  return (
    <NotificationsPage
      scope={scope}
      selectedId={messageId}
      onSelect={(id) =>
        void navigate(
          id === undefined ? NOTIFICATIONS_PATH : `${NOTIFICATIONS_PATH}/${encodeURIComponent(id)}`
        )
      }
      onNavigate={(url) => void navigate(url)}
    />
  );
};
