export type ForumPosterTheme = 'ink' | 'paper' | 'slate' | 'mist';

export interface ForumPoster {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  date: string;
  theme: ForumPosterTheme;
}
