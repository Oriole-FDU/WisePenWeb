export interface ForumCommentAuthor {
  uid?: string;
  username: string;
  avatarUrl?: string;
  avatarClassName?: string;
}

export interface ForumComment {
  id: string;
  author: ForumCommentAuthor;
  publishedAt: string;
  content: string;
  replies?: ForumComment[];
}
