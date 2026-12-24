import { Avatar, AvatarFallback } from '@wisepen/base-components/components/avatar';
import { UserRound } from 'lucide-react';
import type * as React from 'react';

import { useCurrentUserDisplayName } from '../session/use-current-user';

export const UserAvatar: React.FC = () => {
  const displayName = useCurrentUserDisplayName();
  const initial = displayName ? Array.from(displayName)[0]?.toUpperCase() : undefined;

  return (
    <Avatar aria-hidden="true">
      <AvatarFallback className="font-medium">
        {initial ?? <UserRound className="size-4" />}
      </AvatarFallback>
    </Avatar>
  );
};
