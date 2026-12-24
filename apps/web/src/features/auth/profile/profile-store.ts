import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProfileOverrides {
  displayName?: string;
  bio?: string;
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
