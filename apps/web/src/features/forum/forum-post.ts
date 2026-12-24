export type ForumPostContent =
  | {
      kind: 'text';
      excerpt: string;
    }
  | {
      kind: 'image';
      alt: string;
    }
  | {
      kind: 'video';
      alt: string;
      duration: string;
    };

export interface ForumPostStats {
  likes: number;
  comments: number;
}

export interface ForumPost {
  id: string;
  forum: string;
  publishedAt: string;
  title: string;
  content: ForumPostContent;
  stats: ForumPostStats;
}
