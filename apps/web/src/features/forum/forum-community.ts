const JOINED_COMMUNITIES_KEY = 'wisepen:forum:joined-communities';

export const forumCommunityIds = ['frontend', 'design', 'showcase', 'campus'] as const;

export type ForumCommunityId = (typeof forumCommunityIds)[number];
export type ForumCommunityIconName = 'code' | 'palette' | 'sparkles' | 'campus';

export interface ForumCommunity {
  id: ForumCommunityId;
  slug: string;
  name: string;
  description: string;
  icon: ForumCommunityIconName;
  memberCount: number;
  tags: readonly string[];
  rules: readonly string[];
}

export const forumCommunities: readonly ForumCommunity[] = [
  {
    id: 'frontend',
    slug: 'frontend',
    name: '前端开发',
    description: '工程实践、组件设计与协作经验',
    icon: 'code',
    memberCount: 1284,
    tags: ['React', '组件设计', '工程化'],
    rules: ['保持技术讨论具体、可复现', '尊重原创，转载请注明来源'],
  },
  {
    id: 'design',
    slug: 'design',
    name: '设计交流',
    description: '界面、交互与视觉表达',
    icon: 'palette',
    memberCount: 936,
    tags: ['界面设计', '交互', '设计系统'],
    rules: ['鼓励给出具体反馈与修改建议', '引用他人作品时注明来源'],
  },
  {
    id: 'showcase',
    slug: 'showcase',
    name: '作品分享',
    description: '阶段性作品与创作过程',
    icon: 'sparkles',
    memberCount: 642,
    tags: ['项目', '创作过程', '复盘'],
    rules: ['分享作品时尽量补充背景与过程', '友善讨论，不攻击创作者'],
  },
  {
    id: 'campus',
    slug: 'campus',
    name: '校园生活',
    description: '校园见闻与日常记录',
    icon: 'campus',
    memberCount: 1856,
    tags: ['校园', '活动', '日常'],
    rules: ['不要发布他人隐私信息', '活动信息请核对来源与时间'],
  },
];

export const defaultJoinedCommunities: readonly ForumCommunityId[] = ['frontend', 'design'];

function isForumCommunityId(value: unknown): value is ForumCommunityId {
  return typeof value === 'string' && forumCommunityIds.includes(value as ForumCommunityId);
}

export function getForumCommunityById(id: ForumCommunityId): ForumCommunity {
  return forumCommunities.find((community) => community.id === id) ?? forumCommunities[0];
}

export function findForumCommunityBySlug(slug: string): ForumCommunity | undefined {
  return forumCommunities.find((community) => community.slug === slug);
}

export function findForumCommunityByName(name: string): ForumCommunity | undefined {
  return forumCommunities.find((community) => community.name === name);
}

export function readJoinedCommunities(): ForumCommunityId[] {
  if (typeof window === 'undefined') return [...defaultJoinedCommunities];

  try {
    const raw = window.localStorage.getItem(JOINED_COMMUNITIES_KEY);
    if (!raw) return [...defaultJoinedCommunities];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...defaultJoinedCommunities];

    const saved = new Set<ForumCommunityId>();
    for (const item of parsed) {
      if (isForumCommunityId(item)) {
        saved.add(item);
        continue;
      }
      if (typeof item === 'string') {
        const legacyCommunity = findForumCommunityByName(item);
        if (legacyCommunity) saved.add(legacyCommunity.id);
      }
    }
    return forumCommunityIds.filter((id) => saved.has(id));
  } catch {
    return [...defaultJoinedCommunities];
  }
}

export function writeJoinedCommunities(communities: readonly ForumCommunityId[]) {
  try {
    window.localStorage.setItem(JOINED_COMMUNITIES_KEY, JSON.stringify(communities));
  } catch {
    // 本地存储不可用时，本次会话内仍保留加入状态。
  }
}
