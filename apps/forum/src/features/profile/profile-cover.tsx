import type * as React from 'react';

import type { PublicProfile } from '@/features/account';

interface ProfileCoverProps {
  profile: PublicProfile;
}

export const ProfileCover: React.FC<ProfileCoverProps> = ({ profile }) => {
  const initial = Array.from(profile.displayName.trim())[0]?.toUpperCase() ?? '?';

  return (
    <div
      aria-hidden="true"
      className="relative h-28 overflow-hidden rounded-lg border bg-neutral-100"
    >
      {profile.avatar && (
        <img
          src={profile.avatar}
          alt=""
          className="absolute inset-0 size-full scale-110 object-cover opacity-25 blur-sm grayscale"
        />
      )}
      <div className="absolute -top-16 -right-8 size-44 rounded-full border-[20px] border-neutral-200/70" />
      <div className="absolute -bottom-20 left-8 size-40 rounded-full bg-neutral-200/50 blur-2xl" />
      <span className="absolute right-5 -bottom-7 text-[7.5rem] leading-none font-semibold tracking-tighter text-neutral-200/90 select-none">
        {initial}
      </span>
    </div>
  );
};
