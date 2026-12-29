import { useSessionCanAct } from '@wisepen/auth';
import { buttonVariants } from '@wisepen/base-components/components/button';
import { Bell } from 'lucide-react';
import * as React from 'react';
import { NavLink } from 'react-router';

import { readNotificationsTitle } from '@/features/notifications';

import { NOTIFICATIONS_PATH } from '../routes/paths';

export const NotificationsNavLink: React.FC = () => {
  const canAct = useSessionCanAct();
  const [title] = React.useState(readNotificationsTitle);
  return (
    <NavLink
      to={NOTIFICATIONS_PATH}
      aria-label={title}
      title={title}
      inert={!canAct}
      className={buttonVariants({
        variant: 'ghost',
        size: 'icon',
        className: 'rounded-full aria-[current=page]:bg-muted',
      })}
    >
      <Bell aria-hidden="true" />
    </NavLink>
  );
};
