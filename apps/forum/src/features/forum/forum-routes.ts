export const FORUM_HOME_PATH = '/forum';
export const FORUM_COMMUNITIES_PATH = `${FORUM_HOME_PATH}/communities`;

export function forumCommunityPath(slug: string): string {
  return `${FORUM_COMMUNITIES_PATH}/${encodeURIComponent(slug)}`;
}

export function forumPostPath(postId: string): string {
  return `${FORUM_HOME_PATH}/posts/${encodeURIComponent(postId)}`;
}

export function forumDraftEditPath(draftId: string): string {
  return `${FORUM_HOME_PATH}/posts/new?draft=${encodeURIComponent(draftId)}`;
}
