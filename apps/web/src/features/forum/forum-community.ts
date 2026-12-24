const JOINED_COMMUNITIES_KEY = 'wisepen:forum:joined-communities';

export const forumCommunityCategoryIds = ['tech', 'design', 'campus', 'interest'] as const;

export type ForumCommunityCategoryId = (typeof forumCommunityCategoryIds)[number];

export interface ForumCommunityCategory {
  id: ForumCommunityCategoryId;
  name: string;
}

export const forumCommunityCategories: readonly ForumCommunityCategory[] = [
  { id: 'tech', name: '技术开发' },
  { id: 'design', name: '设计创作' },
  { id: 'campus', name: '校园生活' },
  { id: 'interest', name: '兴趣同好' },
];

export const forumCommunityIds = [
  'frontend',
  'backend',
  'ai',
  'mobile',
  'open-source',
  'algorithms',
  'design',
  'showcase',
  'photography',
  'writing',
  'typography',
  'illustration',
  'campus',
  'clubs',
  'career',
  'postgraduate',
  'study-abroad',
  'volunteer',
  'games',
  'films',
  'music',
  'reading',
  'fitness',
  'food',
] as const;

export type ForumCommunityId = (typeof forumCommunityIds)[number];
export type ForumCommunityIconName =
  | 'code'
  | 'server'
  | 'brain'
  | 'smartphone'
  | 'git-branch'
  | 'binary'
  | 'palette'
  | 'sparkles'
  | 'camera'
  | 'pen'
  | 'type'
  | 'brush'
  | 'campus'
  | 'users'
  | 'briefcase'
  | 'book-open'
  | 'plane'
  | 'heart-handshake'
  | 'gamepad'
  | 'film'
  | 'music'
  | 'library'
  | 'dumbbell'
  | 'utensils';

export interface ForumCommunity {
  id: ForumCommunityId;
  slug: string;
  name: string;
  description: string;
  icon: ForumCommunityIconName;
  categoryId: ForumCommunityCategoryId;
  featured?: boolean;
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
    categoryId: 'tech',
    featured: true,
    memberCount: 1284,
    tags: ['React', '组件设计', '工程化'],
    rules: ['保持技术讨论具体、可复现', '尊重原创，转载请注明来源'],
  },
  {
    id: 'backend',
    slug: 'backend',
    name: '后端与架构',
    description: '服务架构、数据库与稳定性实践',
    icon: 'server',
    categoryId: 'tech',
    memberCount: 968,
    tags: ['后端', '分布式', '数据库'],
    rules: ['讨论方案时补充上下文与权衡', '不发布未脱敏的线上数据'],
  },
  {
    id: 'ai',
    slug: 'ai',
    name: '人工智能',
    description: '大模型、机器学习与前沿应用',
    icon: 'brain',
    categoryId: 'tech',
    featured: true,
    memberCount: 2140,
    tags: ['大模型', '机器学习', '应用实践'],
    rules: ['分享实验时说明数据与评测条件', '不传播未经证实的模型结论'],
  },
  {
    id: 'mobile',
    slug: 'mobile',
    name: '移动开发',
    description: 'iOS、Android 与跨端开发',
    icon: 'smartphone',
    categoryId: 'tech',
    memberCount: 764,
    tags: ['iOS', 'Android', '跨端'],
    rules: ['问题描述请附上系统与版本', '尊重不同技术栈的选择'],
  },
  {
    id: 'open-source',
    slug: 'open-source',
    name: '开源项目',
    description: '项目协作、维护经验与贡献入门',
    icon: 'git-branch',
    categoryId: 'tech',
    memberCount: 586,
    tags: ['开源', 'GitHub', '协作'],
    rules: ['转载项目请注明来源与许可证', '友善反馈，不嘲讽新手提问'],
  },
  {
    id: 'algorithms',
    slug: 'algorithms',
    name: '算法与竞赛',
    description: '算法训练、题解交流与竞赛组队',
    icon: 'binary',
    categoryId: 'tech',
    memberCount: 1127,
    tags: ['算法', '题解', '竞赛'],
    rules: ['题解优先说明思路再贴代码', '不直接索要完整答案'],
  },
  {
    id: 'design',
    slug: 'design',
    name: '设计交流',
    description: '界面、交互与视觉表达',
    icon: 'palette',
    categoryId: 'design',
    featured: true,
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
    categoryId: 'design',
    memberCount: 642,
    tags: ['项目', '创作过程', '复盘'],
    rules: ['分享作品时尽量补充背景与过程', '友善讨论，不攻击创作者'],
  },
  {
    id: 'photography',
    slug: 'photography',
    name: '摄影记录',
    description: '光影、构图与校园影像记录',
    icon: 'camera',
    categoryId: 'design',
    featured: true,
    memberCount: 528,
    tags: ['摄影', '构图', '后期'],
    rules: ['发布他人肖像前先征得同意', '分享后期过程比只发成片更受欢迎'],
  },
  {
    id: 'writing',
    slug: 'writing',
    name: '写作与表达',
    description: '长文写作、叙事与编辑经验',
    icon: 'pen',
    categoryId: 'design',
    memberCount: 873,
    tags: ['写作', '叙事', '编辑'],
    rules: ['引用他人文字请标注出处', '鼓励具体建议，不攻击表达方式'],
  },
  {
    id: 'typography',
    slug: 'typography',
    name: '字体与排版',
    description: '字体选择、版式节奏与阅读体验',
    icon: 'type',
    categoryId: 'design',
    memberCount: 412,
    tags: ['字体', '版式', '阅读'],
    rules: ['讨论字体时注明使用场景', '不传播未授权字体文件'],
  },
  {
    id: 'illustration',
    slug: 'illustration',
    name: '插画与手绘',
    description: '插画创作、手绘练习与灵感整理',
    icon: 'brush',
    categoryId: 'design',
    memberCount: 679,
    tags: ['插画', '手绘', '灵感'],
    rules: ['明确标注临摹与原创作品', '引用参考素材时说明来源'],
  },
  {
    id: 'campus',
    slug: 'campus',
    name: '校园生活',
    description: '校园见闻与日常记录',
    icon: 'campus',
    categoryId: 'campus',
    featured: true,
    memberCount: 1856,
    tags: ['校园', '活动', '日常'],
    rules: ['不要发布他人隐私信息', '活动信息请核对来源与时间'],
  },
  {
    id: 'clubs',
    slug: 'clubs',
    name: '社团活动',
    description: '社团招新、活动预告与现场记录',
    icon: 'users',
    categoryId: 'campus',
    memberCount: 742,
    tags: ['社团', '活动', '招新'],
    rules: ['活动信息请写清时间与地点', '招新宣传请保持内容真实'],
  },
  {
    id: 'career',
    slug: 'career',
    name: '求职实习',
    description: '简历、面试与实习求职经验',
    icon: 'briefcase',
    categoryId: 'campus',
    featured: true,
    memberCount: 1930,
    tags: ['求职', '实习', '面试'],
    rules: ['分享面经时隐去公司与个人信息', '不发布虚假招聘或付费内推信息'],
  },
  {
    id: 'postgraduate',
    slug: 'postgraduate',
    name: '考研交流',
    description: '备考计划、资料互助与上岸复盘',
    icon: 'book-open',
    categoryId: 'campus',
    memberCount: 1408,
    tags: ['考研', '备考', '经验'],
    rules: ['资料分享请确认版权与来源', '理性讨论，不制造备考焦虑'],
  },
  {
    id: 'study-abroad',
    slug: 'study-abroad',
    name: '留学申请',
    description: '院校申请、语言考试与海外生活',
    icon: 'plane',
    categoryId: 'campus',
    memberCount: 465,
    tags: ['留学', '申请', '语言'],
    rules: ['经验贴请注明申请年份与专业', '不发布未经核实的招生承诺'],
  },
  {
    id: 'volunteer',
    slug: 'volunteer',
    name: '志愿公益',
    description: '志愿活动、公益项目与经历分享',
    icon: 'heart-handshake',
    categoryId: 'campus',
    memberCount: 521,
    tags: ['志愿', '公益', '服务'],
    rules: ['活动招募请注明组织方与联系人', '保护服务对象的隐私与尊严'],
  },
  {
    id: 'games',
    slug: 'games',
    name: '游戏交流',
    description: '主机、独立游戏与联机搭子',
    icon: 'gamepad',
    categoryId: 'interest',
    memberCount: 3204,
    tags: ['主机', '独立游戏', '联机'],
    rules: ['讨论剧情时注意标注剧透', '联机招募请写清平台与时间'],
  },
  {
    id: 'films',
    slug: 'films',
    name: '影视讨论',
    description: '电影、剧集与影像评论',
    icon: 'film',
    categoryId: 'interest',
    memberCount: 2675,
    tags: ['电影', '剧集', '影评'],
    rules: ['发布剧透前请在标题中提示', '尊重不同审美与观影偏好'],
  },
  {
    id: 'music',
    slug: 'music',
    name: '音乐分享',
    description: '歌单、现场演出与乐器练习',
    icon: 'music',
    categoryId: 'interest',
    memberCount: 1596,
    tags: ['歌单', '现场', '乐器'],
    rules: ['分享音源请使用合法链接', '乐器练习问题请描述具体卡点'],
  },
  {
    id: 'reading',
    slug: 'reading',
    name: '阅读打卡',
    description: '读书笔记、书单与共读计划',
    icon: 'library',
    categoryId: 'interest',
    memberCount: 1104,
    tags: ['读书', '书单', '共读'],
    rules: ['书评请尽量写出个人思考', '共读计划请写清进度与参与方式'],
  },
  {
    id: 'fitness',
    slug: 'fitness',
    name: '运动健身',
    description: '跑步、力量训练与运动搭子',
    icon: 'dumbbell',
    categoryId: 'interest',
    memberCount: 1382,
    tags: ['跑步', '健身', '运动'],
    rules: ['训练建议请结合个人情况', '不发布夸大效果的健身广告'],
  },
  {
    id: 'food',
    slug: 'food',
    name: '美食探店',
    description: '食堂测评、探店记录与下厨日常',
    icon: 'utensils',
    categoryId: 'interest',
    memberCount: 2270,
    tags: ['食堂', '探店', '下厨'],
    rules: ['探店评价请保持真实客观', '不发布未核实的商家优惠信息'],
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

export function isForumCommunityCategoryId(value: string): value is ForumCommunityCategoryId {
  return forumCommunityCategoryIds.includes(value as ForumCommunityCategoryId);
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
