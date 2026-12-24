import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ProfileOverrides {
  displayName?: string;
  bio?: string;
  avatar?: string;
}

interface ProfileStore extends ProfileOverrides {
  updateProfile: (profile: ProfileOverrides) => void;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      updateProfile: (profile) => set(profile),
    }),
    { name: 'wisepen:profile-overrides' },
  ),
);
