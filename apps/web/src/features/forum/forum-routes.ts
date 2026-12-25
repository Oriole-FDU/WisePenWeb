export const FORUM_HOME_PATH = '/forum';
export const FORUM_COMMUNITIES_PATH = `${FORUM_HOME_PATH}/communities`;
export const FORUM_COMMUNITIES_MINE_PATH = `${FORUM_COMMUNITIES_PATH}/mine`;
export const FORUM_COMMUNITIES_NEW_PATH = `${FORUM_COMMUNITIES_PATH}/new`;
export const FORUM_COMMUNITIES_SEARCH_PATH = `${FORUM_COMMUNITIES_PATH}/search`;

export type ForumCommunityManageTab = 'overview' | 'content' | 'rules' | 'members' | 'settings';

export function forumCommunityPath(slug: string): string {
  return `${FORUM_COMMUNITIES_PATH}/${encodeURIComponent(slug)}`;
}

export function forumCommunityManagePath(
  slug: string,
  tab?: ForumCommunityManageTab,
): string {
  const path = `${forumCommunityPath(slug)}/manage`;
  return tab && tab !== 'overview' ? `${path}?tab=${tab}` : path;
}

export function forumCommunityCreatePath(name?: string): string {
  const query = name?.trim();
  return query
    ? `${FORUM_COMMUNITIES_NEW_PATH}?name=${encodeURIComponent(query)}`
    : FORUM_COMMUNITIES_NEW_PATH;
}

export function forumPostPath(postId: string): string {
  return `${FORUM_HOME_PATH}/posts/${encodeURIComponent(postId)}`;
}

export function forumDraftEditPath(draftId: string): string {
  return `${FORUM_HOME_PATH}/posts/new?draft=${encodeURIComponent(draftId)}`;
}
