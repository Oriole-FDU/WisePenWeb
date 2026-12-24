export interface ForumCommentAuthor {
  username: string;
  avatarUrl?: string;
  avatarClassName?: string;
}

export interface ForumComment {
  id: string;
  author: ForumCommentAuthor;
  publishedAt: string;
  content: string;
  likes: number;
  replies?: ForumComment[];
}
