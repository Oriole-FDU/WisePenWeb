import { Avatar, AvatarFallback, AvatarImage } from '@wisepen/base-components/components/avatar';
import { cn } from 'cn';
import { UserRound } from 'lucide-react';
import type * as React from 'react';

import {
  type CurrentUserProfile,
  useCurrentUserProfile,
} from '../profile/use-current-user-profile';

interface UserAvatarProps {
  profile?: Pick<CurrentUserProfile, 'avatar' | 'displayName'>;
  size?: 'default' | 'sm' | 'lg' | 'xl';
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ profile: profileOverride, size }) => {
  const currentProfile = useCurrentUserProfile();
  const profile = profileOverride ?? currentProfile;
  const displayName = profile.displayName?.trim();
  const initial = displayName ? Array.from(displayName)[0]?.toUpperCase() : undefined;
  const avatarSize = size === 'xl' ? 'default' : size;

  return (
    <Avatar aria-hidden="true" size={avatarSize} className={cn(size === 'xl' && 'size-20')}>
      {profile.avatar && <AvatarImage src={profile.avatar} alt="" />}
      <AvatarFallback className={cn('font-medium', size === 'xl' && 'text-xl')}>
        {initial ?? <UserRound className={size === 'xl' ? 'size-7' : 'size-4'} />}
      </AvatarFallback>
    </Avatar>
  );
};
