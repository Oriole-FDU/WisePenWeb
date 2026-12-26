export type ForumPosterTheme = 'ink' | 'paper' | 'slate' | 'mist';

export interface ForumPoster {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  date: string;
  theme: ForumPosterTheme;
}

export const forumPosters: readonly ForumPoster[] = [
  {
    id: 'poster-creative-market',
    eyebrow: '本周活动',
    title: '校园创意市集',
    description: '把灵感带到操场上',
    date: '10.18 周六',
    theme: 'ink',
  },
  {
    id: 'poster-final-review',
    eyebrow: '学习小组',
    title: '期末互助计划',
    description: '课程笔记与复习搭子',
    date: '12.20 开启',
    theme: 'paper',
  },
  {
    id: 'poster-open-source',
    eyebrow: '技术分享',
    title: '开源项目开放日',
    description: '一起提交第一个 PR',
    date: '周四 19:00',
    theme: 'slate',
  },
  {
    id: 'poster-winter-film',
    eyebrow: '校园放映',
    title: '冬日电影放映',
    description: '露天放映 · 自由入场',
    date: '周五 18:30',
    theme: 'mist',
  },
];
