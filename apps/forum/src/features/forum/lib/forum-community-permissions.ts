import type { ForumCommunity, ForumCommunityRole } from '../types/forum-community';

export function getForumCommunityRole(
  community: ForumCommunity,
  viewerId: string
): ForumCommunityRole | null {
  if (!viewerId) return null;
  if (community.ownerUid === viewerId) return 'owner';
  if (community.moderatorUids.includes(viewerId)) return 'moderator';
  return null;
}

export function isForumCommunityJoined(
  community: ForumCommunity,
  joinedIds: readonly string[],
  viewerId: string
): boolean {
  return getForumCommunityRole(community, viewerId) !== null || joinedIds.includes(community.id);
}

export function canModerateForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.status === 'active' && getForumCommunityRole(community, viewerId) !== null;
}

export function canEditForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.ownerUid === viewerId;
}

export function canTransferForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.status === 'active' && community.ownerUid === viewerId;
}

export function canArchiveForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.status === 'active' && community.ownerUid === viewerId;
}
