export const FORUM_HOME_PATH = '/forum';

export function forumPostPath(postId: string): string {
  return `${FORUM_HOME_PATH}/posts/${encodeURIComponent(postId)}`;
}
