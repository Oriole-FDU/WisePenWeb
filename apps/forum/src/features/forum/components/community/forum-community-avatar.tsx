import { Avatar, AvatarFallback, AvatarImage } from '@wisepen/base-components/components/avatar';
import { cn } from 'cn';
import type * as React from 'react';

import type { ForumCommunity } from '../../state/forum-community';

interface ForumCommunityAvatarProps {
  className?: string;
  community: Pick<ForumCommunity, 'id' | 'name'> & { avatarUrl?: string };
  size?: 'default' | 'sm' | 'lg';
}

const avatarTones = [
  'bg-neutral-900 text-neutral-50',
  'bg-neutral-700 text-neutral-50',
  'bg-neutral-300 text-neutral-900',
  'bg-neutral-200 text-neutral-800',
] as const;

function communityInitial(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '社';
}

function avatarTone(id: string): string {
  let hash = 0;
  for (const char of id) {
    const codePoint = char.codePointAt(0);
    if (codePoint !== undefined) hash = (hash * 31 + codePoint) % avatarTones.length;
  }
  return avatarTones[hash];
}

export const ForumCommunityAvatar: React.FC<ForumCommunityAvatarProps> = ({
  className,
  community,
  size = 'default',
}) => {
  return (
    <Avatar aria-hidden="true" size={size} className={className}>
      {community.avatarUrl && <AvatarImage src={community.avatarUrl} alt="" />}
      <AvatarFallback
        className={cn('font-semibold', size === 'lg' && 'text-base', avatarTone(community.id))}
      >
        {communityInitial(community.name)}
      </AvatarFallback>
    </Avatar>
  );
};
