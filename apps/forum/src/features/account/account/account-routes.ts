export const PROFILE_PATH = '/profile';
export const SETTINGS_PATH = '/settings';

export function userProfilePath(username: string): string {
  return `${PROFILE_PATH}/${encodeURIComponent(username)}`;
}
