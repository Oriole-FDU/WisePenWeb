import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const JOINED_COMMUNITIES_KEY = 'wisepen:forum:joined-communities';
const FORUM_COMMUNITIES_STORE_KEY = 'wisepen:forum:communities';

export type ForumCommunityCategoryId = string;

export interface ForumCommunityCategory {
  id: ForumCommunityCategoryId;
  name: string;
  group: string;
  keywords?: readonly string[];
}

export const forumCommunityCategories: readonly ForumCommunityCategory[] = [
  { id: 'tech', name: '技术开发', group: '计算机与技术', keywords: ['编程', '开发'] },
  { id: 'frontend', name: '前端开发', group: '计算机与技术', keywords: ['react', 'vue', 'javascript'] },
  { id: 'backend', name: '后端与架构', group: '计算机与技术', keywords: ['服务端', '架构'] },
  { id: 'ai', name: '人工智能', group: '计算机与技术', keywords: ['大模型', '机器学习', 'llm'] },
  { id: 'mobile', name: '移动开发', group: '计算机与技术', keywords: ['ios', 'android', '跨端'] },
  { id: 'data', name: '数据科学', group: '计算机与技术', keywords: ['数据分析', '可视化'] },
  { id: 'algorithms', name: '算法与数据结构', group: '计算机与技术', keywords: ['算法', '竞赛'] },
  { id: 'cloud', name: '云原生与运维', group: '计算机与技术', keywords: ['devops', 'k8s'] },
  { id: 'database', name: '数据库', group: '计算机与技术', keywords: ['sql', '存储'] },
  { id: 'security', name: '网络安全', group: '计算机与技术', keywords: ['安全', '渗透'] },
  { id: 'open-source', name: '开源与协作', group: '计算机与技术', keywords: ['github', '开源'] },
  { id: 'game-dev', name: '游戏开发', group: '计算机与技术', keywords: ['unity', 'unreal'] },
  { id: 'hardware', name: '硬件与嵌入式', group: '计算机与技术', keywords: ['单片机', '电路'] },
  { id: 'robotics', name: '机器人与自动化', group: '计算机与技术', keywords: ['ros', '控制'] },
  { id: 'testing', name: '测试与质量', group: '计算机与技术', keywords: ['qa', '自动化测试'] },
  { id: 'productivity', name: '效率工具', group: '计算机与技术', keywords: ['效率', '工具'] },

  { id: 'design', name: '设计创作', group: '设计与创意', keywords: ['设计'] },
  { id: 'ui-design', name: '界面设计', group: '设计与创意', keywords: ['ui', '视觉'] },
  { id: 'ux-research', name: '用户体验研究', group: '设计与创意', keywords: ['ux', '用户研究'] },
  { id: 'interaction', name: '交互设计', group: '设计与创意', keywords: ['交互', '原型'] },
  { id: 'graphic', name: '平面设计', group: '设计与创意', keywords: ['海报', '版式'] },
  { id: 'branding', name: '品牌设计', group: '设计与创意', keywords: ['品牌', 'vi'] },
  { id: 'illustration', name: '插画与手绘', group: '设计与创意', keywords: ['插画', '手绘'] },
  { id: 'typography', name: '字体与排版', group: '设计与创意', keywords: ['字体', '排版'] },
  { id: 'photography', name: '摄影与影像', group: '设计与创意', keywords: ['摄影', '后期'] },
  { id: 'video', name: '视频与剪辑', group: '设计与创意', keywords: ['视频', '剪辑'] },
  { id: 'animation', name: '动效与动画', group: '设计与创意', keywords: ['动效', '动画'] },
  { id: 'three-d', name: '3D 与建模', group: '设计与创意', keywords: ['3d', '建模'] },
  { id: 'architecture', name: '建筑与空间', group: '设计与创意', keywords: ['建筑', '城市'] },
  { id: 'fashion', name: '时尚与穿搭', group: '设计与创意', keywords: ['穿搭', '时尚'] },
  { id: 'craft', name: '手作与工艺', group: '设计与创意', keywords: ['手作', '工艺'] },
  { id: 'music', name: '音乐与声音', group: '设计与创意', keywords: ['歌单', '乐器'] },

  { id: 'campus', name: '校园生活', group: '校园与成长', keywords: ['校园', '大学'] },
  { id: 'clubs', name: '社团与活动', group: '校园与成长', keywords: ['社团', '活动'] },
  { id: 'study', name: '学习与自习', group: '校园与成长', keywords: ['学习', '自习'] },
  { id: 'postgraduate', name: '考研与升学', group: '校园与成长', keywords: ['考研', '升学'] },
  { id: 'study-abroad', name: '留学与交换', group: '校园与成长', keywords: ['留学', '交换'] },
  { id: 'research', name: '科研与论文', group: '校园与成长', keywords: ['科研', '论文'] },
  { id: 'scholarship', name: '奖学金与资助', group: '校园与成长', keywords: ['奖学金', '资助'] },
  { id: 'career', name: '求职与实习', group: '校园与成长', keywords: ['求职', '实习'] },
  { id: 'volunteer', name: '志愿与公益', group: '校园与成长', keywords: ['志愿', '公益'] },
  { id: 'mentorship', name: '导师与成长', group: '校园与成长', keywords: ['导师', '成长'] },
  { id: 'languages', name: '语言学习', group: '校园与成长', keywords: ['英语', '语言'] },
  { id: 'campus-media', name: '校园媒体', group: '校园与成长', keywords: ['校媒', '新闻'] },

  { id: 'interest', name: '兴趣同好', group: '兴趣与生活', keywords: ['生活', '兴趣'] },
  { id: 'games', name: '游戏与电竞', group: '兴趣与生活', keywords: ['主机', '联机'] },
  { id: 'films', name: '影视讨论', group: '兴趣与生活', keywords: ['电影', '剧集'] },
  { id: 'anime', name: '动画与漫画', group: '兴趣与生活', keywords: ['动漫', '漫画'] },
  { id: 'reading', name: '读书与书单', group: '兴趣与生活', keywords: ['读书', '书单'] },
  { id: 'writing', name: '写作与表达', group: '兴趣与生活', keywords: ['写作', '叙事'] },
  { id: 'travel', name: '旅行与见闻', group: '兴趣与生活', keywords: ['旅行', '攻略'] },
  { id: 'food', name: '美食与探店', group: '兴趣与生活', keywords: ['美食', '探店'] },
  { id: 'cooking', name: '下厨与食谱', group: '兴趣与生活', keywords: ['下厨', '食谱'] },
  { id: 'pets', name: '宠物', group: '兴趣与生活', keywords: ['猫', '狗'] },
  { id: 'plants', name: '植物与园艺', group: '兴趣与生活', keywords: ['植物', '园艺'] },
  { id: 'sports', name: '球类运动', group: '兴趣与生活', keywords: ['篮球', '足球'] },
  { id: 'fitness', name: '跑步与健身', group: '兴趣与生活', keywords: ['跑步', '训练'] },
  { id: 'outdoor', name: '户外与露营', group: '兴趣与生活', keywords: ['徒步', '露营'] },
  { id: 'board-games', name: '桌游与卡牌', group: '兴趣与生活', keywords: ['桌游', '卡牌'] },
  { id: 'collecting', name: '收藏与好物', group: '兴趣与生活', keywords: ['收藏', '好物'] },

  { id: 'philosophy', name: '哲学与思辨', group: '人文与社科', keywords: ['哲学', '思想'] },
  { id: 'psychology', name: '心理学', group: '人文与社科', keywords: ['心理', '情绪'] },
  { id: 'history', name: '历史', group: '人文与社科', keywords: ['历史', '考古'] },
  { id: 'literature', name: '文学与批评', group: '人文与社科', keywords: ['文学', '书评'] },
  { id: 'sociology', name: '社会学与人类学', group: '人文与社科', keywords: ['社会', '人类学'] },
  { id: 'economics', name: '经济与金融', group: '人文与社科', keywords: ['经济', '金融'] },
  { id: 'law', name: '法律与公共事务', group: '人文与社科', keywords: ['法律', '公共'] },
  { id: 'education', name: '教育与教学', group: '人文与社科', keywords: ['教育', '教学'] },
  { id: 'media', name: '媒体与传播', group: '人文与社科', keywords: ['媒体', '传播'] },
  { id: 'environment', name: '环境与可持续', group: '人文与社科', keywords: ['环保', '可持续'] },
  { id: 'astronomy', name: '天文与宇宙', group: '人文与社科', keywords: ['天文', '宇宙'] },
  { id: 'medicine', name: '医学与健康', group: '人文与社科', keywords: ['医学', '健康'] },

  { id: 'product', name: '产品与策略', group: '职业与商业', keywords: ['产品', '策略'] },
  { id: 'marketing', name: '市场与增长', group: '职业与商业', keywords: ['市场', '增长'] },
  { id: 'entrepreneurship', name: '创业与商业', group: '职业与商业', keywords: ['创业', '商业'] },
  { id: 'management', name: '管理与领导力', group: '职业与商业', keywords: ['管理', '领导力'] },
  { id: 'finance', name: '金融与投资', group: '职业与商业', keywords: ['投资', '金融'] },
  { id: 'consulting', name: '咨询与行业研究', group: '职业与商业', keywords: ['咨询', '行业'] },
  { id: 'hr', name: '人力与组织', group: '职业与商业', keywords: ['人力', '组织'] },
  { id: 'sales', name: '销售与客户', group: '职业与商业', keywords: ['销售', '客户'] },
];

export const forumCommunityCategoryIds = forumCommunityCategories.map((category) => category.id);

export const forumCommunityTagSuggestions: readonly string[] = [
  'React',
  'Vue',
  'TypeScript',
  'JavaScript',
  'Next.js',
  'Node.js',
  'Python',
  'Java',
  'Go',
  'Rust',
  '大模型',
  '机器学习',
  '前端',
  '后端',
  '移动开发',
  '开源',
  '算法',
  '数据库',
  '云原生',
  '网络安全',
  '测试',
  '产品设计',
  '交互设计',
  '视觉设计',
  '用户体验',
  '设计系统',
  '字体',
  '插画',
  '摄影',
  '视频',
  '写作',
  '读书',
  '电影',
  '音乐',
  '游戏',
  '校园',
  '求职',
  '考研',
  '留学',
  '科研',
  '社团',
  '志愿公益',
  '跑步',
  '健身',
  '美食',
  '旅行',
  '数码',
  '硬件',
  '机器人',
  '创业',
  '金融',
  '心理学',
  '哲学',
  '历史',
  '语言学习',
  '手作',
  '宠物',
  '植物',
  '天文',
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
  'product-lab',
] as const;

export type ForumCommunityId = string;
export type ForumCommunityRole = 'owner' | 'moderator';
export type ForumCommunityStatus = 'active' | 'archived';

export interface ForumCommunityRule {
  id: string;
  text: string;
}

export interface ForumCommunity {
  id: ForumCommunityId;
  slug: string;
  name: string;
  description: string;
  categoryId: ForumCommunityCategoryId;
  featured?: boolean;
  memberCount: number;
  tags: readonly string[];
  rules: readonly ForumCommunityRule[];
  ownerUid: string;
  moderatorUids: readonly string[];
  memberUids: readonly string[];
  status: ForumCommunityStatus;
  avatarUrl?: string;
  createdAt: string;
  lastActiveAt: string;
}

interface ForumCommunitySeed {
  id: string;
  slug: string;
  ownerUid?: string;
  name: string;
  description: string;
  categoryId: ForumCommunityCategoryId;
  featured?: boolean;
  memberCount: number;
  tags: readonly string[];
  rules: readonly string[];
}

const seedCommunityData: readonly ForumCommunitySeed[] = [
  {
    id: 'frontend',
    slug: 'frontend',
    name: '前端开发',
    description: '工程实践、组件设计与协作经验',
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
    categoryId: 'interest',
    memberCount: 2270,
    tags: ['食堂', '探店', '下厨'],
    rules: ['探店评价请保持真实客观', '不发布未核实的商家优惠信息'],
  },
  {
    id: 'product-lab',
    slug: 'product-lab',
    ownerUid: 'zhaojingyan',
    name: '产品实验室',
    description: '产品方法、用户研究与从想法到上线的实践',
    categoryId: 'product',
    memberCount: 486,
    tags: ['产品设计', '交互设计', '用户体验'],
    rules: ['讨论方案时先交代用户场景', '分享结论时说明依据与局限'],
  },
];

const seedOwnerUids = ['zhouyuan', 'linzhiyuan', 'chenyu', 'suhe'] as const;
const seedMemberUids = ['zhaojingyan', 'zhouyuan', 'linzhiyuan', 'chenyu', 'suhe'] as const;

function createSeedCommunities(): ForumCommunity[] {
  return seedCommunityData.map((community, index) => {
    const ownerUid =
      community.ownerUid ??
      (community.id === 'frontend'
        ? 'local-user'
        : seedOwnerUids[index % seedOwnerUids.length]);
    const memberUids = [
      ownerUid,
      ...seedMemberUids.filter((uid, memberIndex) => uid !== ownerUid && (index + memberIndex) % 3 === 0),
    ];
    return {
      ...community,
      rules: community.rules.map((text, ruleIndex) => ({
        id: `${community.id}-rule-${ruleIndex + 1}`,
        text,
      })),
      ownerUid,
      moderatorUids: [],
      memberUids: [...new Set(memberUids)],
      status: 'active',
      createdAt: new Date(Date.UTC(2025, 9, 1 + index)).toISOString(),
      lastActiveAt: new Date(Date.now() - (index + 1) * 37 * 60 * 1000).toISOString(),
    };
  });
}

export const forumCommunities: readonly ForumCommunity[] = createSeedCommunities();

export const defaultJoinedCommunities: readonly ForumCommunityId[] = ['frontend', 'design'];

export interface ForumCommunityDraft {
  name: string;
  description: string;
  categoryId: ForumCommunityCategoryId;
  tags: readonly string[];
}

export interface ForumCommunityFieldErrors {
  name?: string;
  categoryId?: string;
  description?: string;
  tags?: string;
}

export interface ForumCommunitySearchResult {
  community: ForumCommunity;
  score: number;
}

export type CreateForumCommunityResult =
  | { ok: true; community: ForumCommunity }
  | { ok: false; errors: ForumCommunityFieldErrors };

export type ForumCommunityUpdate = Partial<
  Pick<ForumCommunity, 'name' | 'description' | 'categoryId' | 'tags' | 'avatarUrl'>
>;

interface ForumCommunityStore {
  communities: ForumCommunity[];
  joinedIds: ForumCommunityId[];
  createCommunity: (input: ForumCommunityDraft, ownerUid: string) => CreateForumCommunityResult;
  updateCommunity: (
    communityId: ForumCommunityId,
    actorUid: string,
    update: ForumCommunityUpdate,
  ) => boolean;
  updateCommunityRules: (
    communityId: ForumCommunityId,
    actorUid: string,
    rules: readonly ForumCommunityRule[],
  ) => boolean;
  setCommunityStatus: (
    communityId: ForumCommunityId,
    actorUid: string,
    status: ForumCommunityStatus,
  ) => boolean;
  transferOwnership: (
    communityId: ForumCommunityId,
    actorUid: string,
    newOwnerUid: string,
  ) => boolean;
  setJoined: (communityId: ForumCommunityId, joined: boolean, viewerId: string) => void;
  touchCommunity: (communityId: ForumCommunityId) => void;
}

export function isForumCommunityCategoryId(value: string): value is ForumCommunityCategoryId {
  return forumCommunityCategoryIds.includes(value as ForumCommunityCategoryId);
}

export function getForumCommunityCategory(
  categoryId: ForumCommunityCategoryId,
): ForumCommunityCategory {
  return (
    forumCommunityCategories.find((category) => category.id === categoryId) ??
    forumCommunityCategories[0]
  );
}

export function findForumCommunityCategory(
  categoryId: ForumCommunityCategoryId,
): ForumCommunityCategory | undefined {
  return forumCommunityCategories.find((category) => category.id === categoryId);
}

export function searchForumCommunityCategories(query: string): ForumCommunityCategory[] {
  const normalizedQuery = query.normalize('NFKC').trim().toLowerCase();
  if (!normalizedQuery) return [...forumCommunityCategories];
  return forumCommunityCategories.filter((category) => {
    const searchText = [category.name, category.group, ...(category.keywords ?? [])]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase();
    return searchText.includes(normalizedQuery);
  });
}

export function normalizeForumCommunityTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const value of tags) {
    const tag = value.trim().replace(/^#/, '');
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    normalized.push(tag);
    if (normalized.length >= 4) break;
  }
  return normalized;
}

export function validateForumCommunityDraft(
  draft: ForumCommunityDraft,
): ForumCommunityFieldErrors {
  const errors: ForumCommunityFieldErrors = {};
  const name = draft.name.trim();
  const description = draft.description.trim();

  if (name.length < 2 || name.length > 24) {
    errors.name = '社区名称需为 2–24 个字符';
  }

  if (!isForumCommunityCategoryId(draft.categoryId)) {
    errors.categoryId = '请选择社区分类';
  }

  if (description.length < 4 || description.length > 120) {
    errors.description = '简介需为 4–120 个字符';
  }

  const tags = normalizeForumCommunityTags(draft.tags);
  if (tags.some((tag) => tag.length > 12)) {
    errors.tags = '每个标签最多 12 个字符';
  } else if (tags.length > 4) {
    errors.tags = '最多添加 4 个标签';
  }

  return errors;
}

export function createForumCommunityUid(
  communities: readonly ForumCommunity[],
): ForumCommunityId {
  const existingIds = new Set(communities.map((community) => community.id));
  let uid = '';
  do {
    const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
        : Math.random().toString(36).slice(2, 12);
    uid = `c_${randomPart}`;
  } while (existingIds.has(uid));
  return uid;
}

function normalizeSearchText(value: string): string {
  return value.normalize('NFKC').trim().toLowerCase();
}

function scoreCommunityQuery(
  community: ForumCommunity,
  normalizedQuery: string,
  tokens: readonly string[],
): number {
  const name = normalizeSearchText(community.name);
  const slug = normalizeSearchText(community.slug);
  const description = normalizeSearchText(community.description);
  const tags = community.tags.map(normalizeSearchText);

  if (name === normalizedQuery || slug === normalizedQuery) return 1200;
  if (name.startsWith(normalizedQuery) || slug.startsWith(normalizedQuery)) return 900;
  if (name.includes(normalizedQuery) || slug.includes(normalizedQuery)) return 720;
  if (tags.includes(normalizedQuery)) return 560;
  if (tags.some((tag) => tag.startsWith(normalizedQuery))) return 440;
  if (tags.some((tag) => tag.includes(normalizedQuery))) return 360;
  if (description.includes(normalizedQuery)) return 240;

  if (tokens.length < 2) return 0;
  let score = 0;
  for (const token of tokens) {
    if (name === token || slug === token) score += 180;
    else if (name.startsWith(token) || slug.startsWith(token)) score += 130;
    else if (name.includes(token) || slug.includes(token)) score += 100;
    else if (tags.some((tag) => tag.includes(token))) score += 70;
    else if (description.includes(token)) score += 40;
    else return 0;
  }
  return score;
}

export function searchForumCommunities(
  communities: readonly ForumCommunity[],
  rawQuery: string,
): ForumCommunitySearchResult[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return [];
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return communities
    .filter((community) => community.status === 'active')
    .map((community) => ({
      community,
      score: scoreCommunityQuery(community, normalizedQuery, tokens),
    }))
    .filter((result) => result.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(Boolean(b.community.featured)) - Number(Boolean(a.community.featured)) ||
        b.community.memberCount - a.community.memberCount ||
        a.community.name.localeCompare(b.community.name, 'zh-CN'),
    );
}

function normalizeStoredCommunity(value: unknown): ForumCommunity | undefined {
  if (value === null || typeof value !== 'object') return undefined;
  if (
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !('slug' in value) ||
    typeof value.slug !== 'string' ||
    !('name' in value) ||
    typeof value.name !== 'string' ||
    !('description' in value) ||
    typeof value.description !== 'string' ||
    !('categoryId' in value) ||
    typeof value.categoryId !== 'string' ||
    !isForumCommunityCategoryId(value.categoryId) ||
    !('memberCount' in value) ||
    typeof value.memberCount !== 'number'
  ) {
    return undefined;
  }

  const rawTags = 'tags' in value && Array.isArray(value.tags) ? value.tags : [];
  const rawRules = 'rules' in value && Array.isArray(value.rules) ? value.rules : [];
  const rawModerators =
    'moderatorUids' in value && Array.isArray(value.moderatorUids)
      ? value.moderatorUids.filter((uid): uid is string => typeof uid === 'string')
      : [];
  const rawMembers =
    'memberUids' in value && Array.isArray(value.memberUids)
      ? value.memberUids.filter((uid): uid is string => typeof uid === 'string')
      : [];
  const ownerUid =
    'ownerUid' in value && typeof value.ownerUid === 'string' && value.ownerUid
      ? value.ownerUid
      : 'local-user';
  const now = new Date().toISOString();

  return {
    id: value.id,
    slug: value.slug,
    name: value.name,
    description: value.description,
    categoryId: value.categoryId,
    featured: 'featured' in value && value.featured === true,
    memberCount: Math.max(1, value.memberCount),
    tags: rawTags.filter((tag): tag is string => typeof tag === 'string').slice(0, 4),
    rules: rawRules
      .map((rule, index): ForumCommunityRule | undefined => {
        if (typeof rule === 'string') {
          return { id: `${value.id}-rule-${index + 1}`, text: rule };
        }
        if (
          rule !== null &&
          typeof rule === 'object' &&
          'id' in rule &&
          typeof rule.id === 'string' &&
          'text' in rule &&
          typeof rule.text === 'string'
        ) {
          return { id: rule.id, text: rule.text };
        }
        return undefined;
      })
      .filter((rule): rule is ForumCommunityRule => Boolean(rule)),
    ownerUid,
    moderatorUids: rawModerators,
    memberUids: rawMembers.length > 0 ? rawMembers : [ownerUid],
    status: 'status' in value && value.status === 'archived' ? 'archived' : 'active',
    avatarUrl:
      'avatarUrl' in value && typeof value.avatarUrl === 'string' ? value.avatarUrl : undefined,
    createdAt:
      'createdAt' in value && typeof value.createdAt === 'string' ? value.createdAt : now,
    lastActiveAt:
      'lastActiveAt' in value && typeof value.lastActiveAt === 'string'
        ? value.lastActiveAt
        : now,
  };
}

function readInitialJoinedIds(): ForumCommunityId[] {
  if (typeof window === 'undefined') return [...defaultJoinedCommunities];
  try {
    const raw = window.localStorage.getItem(JOINED_COMMUNITIES_KEY);
    if (!raw) return [...defaultJoinedCommunities];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...defaultJoinedCommunities];
    const saved = new Set<ForumCommunityId>();
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      if (forumCommunities.some((community) => community.id === item)) {
        saved.add(item);
        continue;
      }
      const legacyCommunity = findForumCommunityByName(item);
      if (legacyCommunity) saved.add(legacyCommunity.id);
    }
    return [...saved];
  } catch {
    return [...defaultJoinedCommunities];
  }
}

function normalizeJoinedIds(value: unknown): ForumCommunityId[] {
  if (!Array.isArray(value)) return [...defaultJoinedCommunities];
  return [...new Set(value.filter((item): item is string => typeof item === 'string'))];
}

export const useForumCommunityStore = create<ForumCommunityStore>()(
  persist(
    (set, get) => ({
      communities: [...forumCommunities],
      joinedIds: readInitialJoinedIds(),
      createCommunity(input, ownerUid) {
        const draft: ForumCommunityDraft = {
          name: input.name.trim(),
          description: input.description.trim(),
          categoryId: input.categoryId,
          tags: normalizeForumCommunityTags(input.tags),
        };
        const errors = validateForumCommunityDraft(draft);
        if (Object.keys(errors).length > 0) return { ok: false, errors };

        const now = new Date().toISOString();
        const owner = ownerUid || 'local-user';
        const uid = createForumCommunityUid(get().communities);
        const community: ForumCommunity = {
          id: uid,
          slug: uid,
          name: draft.name,
          description: draft.description,
          categoryId: draft.categoryId,
          memberCount: 1,
          tags: draft.tags,
          rules: [],
          ownerUid: owner,
          moderatorUids: [],
          memberUids: [owner],
          status: 'active',
          createdAt: now,
          lastActiveAt: now,
        };
        set((state) => ({
          communities: [community, ...state.communities],
          joinedIds: state.joinedIds.includes(community.id)
            ? state.joinedIds
            : [...state.joinedIds, community.id],
        }));
        return { ok: true, community };
      },
      updateCommunity(communityId, actorUid, update) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        if (!community || community.ownerUid !== actorUid) return false;
        const nextName = update.name?.trim() ?? community.name;
        const nextDescription = update.description?.trim() ?? community.description;
        const nextCategoryId = update.categoryId ?? community.categoryId;
        const nextTags = update.tags ? normalizeForumCommunityTags(update.tags) : community.tags;
        if (nextName.length < 2 || nextName.length > 24) return false;
        if (nextDescription.length < 4 || nextDescription.length > 120) return false;
        const next: ForumCommunity = {
          ...community,
          name: nextName,
          description: nextDescription,
          categoryId: nextCategoryId,
          tags: nextTags,
          avatarUrl: update.avatarUrl,
          lastActiveAt: new Date().toISOString(),
        };
        set({
          communities: state.communities.map((item) => (item.id === communityId ? next : item)),
        });
        return true;
      },
      updateCommunityRules(communityId, actorUid, rules) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        if (!community || !canModerateForumCommunity(community, actorUid)) return false;
        const cleanedRules = rules
          .map((rule, index) => ({
            id: rule.id || `${communityId}-rule-${index + 1}`,
            text: rule.text.trim(),
          }))
          .filter((rule) => rule.text.length > 0)
          .slice(0, 12);
        if (cleanedRules.some((rule) => rule.text.length > 160)) return false;
        set({
          communities: state.communities.map((item) =>
            item.id === communityId
              ? { ...item, rules: cleanedRules, lastActiveAt: new Date().toISOString() }
              : item,
          ),
        });
        return true;
      },
      setCommunityStatus(communityId, actorUid, status) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        if (!community || community.ownerUid !== actorUid) return false;
        set({
          communities: state.communities.map((item) =>
            item.id === communityId
              ? { ...item, status, lastActiveAt: new Date().toISOString() }
              : item,
          ),
        });
        return true;
      },
      transferOwnership(communityId, actorUid, newOwnerUid) {
        const state = get();
        const community = state.communities.find((item) => item.id === communityId);
        const nextOwner = newOwnerUid.trim();
        if (
          !community ||
          community.ownerUid !== actorUid ||
          !nextOwner ||
          nextOwner === community.ownerUid ||
          !community.memberUids.includes(nextOwner)
        ) {
          return false;
        }
        set({
          communities: state.communities.map((item) =>
            item.id === communityId
              ? {
                  ...item,
                  ownerUid: nextOwner,
                  moderatorUids: item.moderatorUids.filter((uid) => uid !== nextOwner),
                  memberUids: item.memberUids.includes(actorUid)
                    ? item.memberUids
                    : [...item.memberUids, actorUid],
                  lastActiveAt: new Date().toISOString(),
                }
              : item,
          ),
          joinedIds: state.joinedIds.includes(communityId)
            ? state.joinedIds
            : [...state.joinedIds, communityId],
        });
        return true;
      },
      setJoined(communityId, joined, viewerId) {
        set((state) => {
          const community = state.communities.find((item) => item.id === communityId);
          if (!community || community.status === 'archived') return state;
          const role = getForumCommunityRole(community, viewerId);
          const isInJoinedIds = state.joinedIds.includes(communityId);
          if (joined) {
            if (role || isInJoinedIds) return state;
            const alreadyKnownMember = community.memberUids.includes(viewerId);
            return {
              joinedIds: [...state.joinedIds, communityId],
              communities: state.communities.map((item) =>
                item.id === communityId
                  ? {
                      ...item,
                      memberCount: alreadyKnownMember
                        ? item.memberCount
                        : item.memberCount + 1,
                      memberUids: alreadyKnownMember
                        ? item.memberUids
                        : [...item.memberUids, viewerId],
                    }
                  : item,
              ),
            };
          }
          if (role === 'owner') return state;
          if (!role && !isInJoinedIds) return state;
          return {
            joinedIds: state.joinedIds.filter((id) => id !== communityId),
            communities: state.communities.map((item) =>
              item.id === communityId
                ? {
                    ...item,
                    memberCount: Math.max(1, item.memberCount - 1),
                    memberUids: item.memberUids.filter((uid) => uid !== viewerId),
                    moderatorUids: item.moderatorUids.filter((uid) => uid !== viewerId),
                  }
                : item,
            ),
          };
        });
      },
      touchCommunity(communityId) {
        set((state) => ({
          communities: state.communities.map((community) =>
            community.id === communityId
              ? { ...community, lastActiveAt: new Date().toISOString() }
              : community,
          ),
        }));
      },
    }),
    {
      name: FORUM_COMMUNITIES_STORE_KEY,
      partialize: (state) => ({
        communities: state.communities,
        joinedIds: state.joinedIds,
      }),
      merge: (persistedState, currentState) => {
        if (persistedState === null || typeof persistedState !== 'object') return currentState;
        const storedCommunities =
          'communities' in persistedState && Array.isArray(persistedState.communities)
            ? persistedState.communities
                .map(normalizeStoredCommunity)
                .filter((community): community is ForumCommunity => Boolean(community))
            : [];
        const mergedSeeds = forumCommunities.map(
          (seed) => storedCommunities.find((community) => community.id === seed.id) ?? seed,
        );
        const customCommunities = storedCommunities.filter(
          (community) => !forumCommunities.some((seed) => seed.id === community.id),
        );
        const mergedCommunities = [...customCommunities, ...mergedSeeds];
        const knownIds = new Set(mergedCommunities.map((community) => community.id));
        const joinedIds =
          'joinedIds' in persistedState ? normalizeJoinedIds(persistedState.joinedIds) : currentState.joinedIds;
        return {
          ...currentState,
          communities: mergedCommunities,
          joinedIds: joinedIds.filter((id) => knownIds.has(id)),
        };
      },
    },
  ),
);

export function isForumCommunityId(value: unknown): value is ForumCommunityId {
  if (typeof value !== 'string') return false;
  return useForumCommunityStore
    .getState()
    .communities.some((community) => community.id === value);
}

export function getForumCommunityById(id: ForumCommunityId): ForumCommunity {
  const communities = useForumCommunityStore.getState().communities;
  return (
    communities.find((community) => community.id === id) ??
    communities.find((community) => community.slug === id) ??
    communities[0] ??
    forumCommunities[0]
  );
}

export function findForumCommunityBySlug(slug: string): ForumCommunity | undefined {
  return useForumCommunityStore
    .getState()
    .communities.find((community) => community.slug === slug);
}

export function findForumCommunityByName(name: string): ForumCommunity | undefined {
  return useForumCommunityStore
    .getState()
    .communities.find((community) => community.name === name);
}

export function useForumCommunities(): ForumCommunity[] {
  return useForumCommunityStore((state) => state.communities);
}

export function useForumJoinedIds(): string[] {
  return useForumCommunityStore((state) => state.joinedIds);
}

export function getForumCommunityRole(
  community: ForumCommunity,
  viewerId: string,
): ForumCommunityRole | null {
  if (!viewerId) return null;
  if (community.ownerUid === viewerId) return 'owner';
  if (community.moderatorUids.includes(viewerId)) return 'moderator';
  return null;
}

export function isForumCommunityJoined(
  community: ForumCommunity,
  joinedIds: readonly string[],
  viewerId: string,
): boolean {
  return getForumCommunityRole(community, viewerId) !== null || joinedIds.includes(community.id);
}

export function canModerateForumCommunity(
  community: ForumCommunity,
  viewerId: string,
): boolean {
  return (
    community.status === 'active' && getForumCommunityRole(community, viewerId) !== null
  );
}

export function canEditForumCommunity(community: ForumCommunity, viewerId: string): boolean {
  return community.ownerUid === viewerId;
}

export function canTransferForumCommunity(
  community: ForumCommunity,
  viewerId: string,
): boolean {
  return community.status === 'active' && community.ownerUid === viewerId;
}

export function canArchiveForumCommunity(
  community: ForumCommunity,
  viewerId: string,
): boolean {
  return community.status === 'active' && community.ownerUid === viewerId;
}

export function formatCommunityActivity(lastActiveAt: string): string {
  const date = new Date(lastActiveAt);
  if (Number.isNaN(date.getTime())) return '未知';
  const elapsed = Date.now() - date.getTime();
  if (elapsed < 60_000) return '刚刚';
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(date);
}

export function readJoinedCommunities(): ForumCommunityId[] {
  return useForumCommunityStore.getState().joinedIds;
}

export function writeJoinedCommunities(communities: readonly ForumCommunityId[]) {
  useForumCommunityStore.setState({ joinedIds: [...new Set(communities)] });
}
