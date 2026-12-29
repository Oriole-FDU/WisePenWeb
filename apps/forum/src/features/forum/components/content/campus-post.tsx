import { EditorContent, useEditor } from '@tiptap/react';
import { MessageCircle } from 'lucide-react';
import type * as React from 'react';
import { Link } from 'react-router';

import { useCurrentUserProfile, userProfilePath } from '@/features/account';

import type { Post } from '../../apis/forum-contract';
import { forumPostPath } from '../../lib/forum-routes';
import { localPostPublishedAt, markdownExcerpt } from '../../state/forum-feed';
import { ForumPostItem } from './forum-post-item';
import { postExtensions } from './post-editor';
import styles from './post-editor.module.scss';

interface PostMarkdownProps {
  markdown: string;
}

const PostMarkdown: React.FC<PostMarkdownProps> = ({ markdown }) => {
  const editor = useEditor(
    {
      extensions: postExtensions(true),
      content: markdown,
      contentType: 'markdown',
      editable: false,
      immediatelyRender: false,
      editorProps: { attributes: { 'aria-label': '帖子正文' } },
    },
    [markdown]
  );
  return <EditorContent editor={editor} className={`${styles.editor} ${styles.reader}`} />;
};

interface CampusPostProps {
  post: Post;
  detail?: boolean;
  locked?: boolean;
  pinned?: boolean;
}

export const CampusPost: React.FC<CampusPostProps> = ({ post, detail, locked, pinned }) => {
  const profile = useCurrentUserProfile();
  const author =
    post.author.username === profile.username
      ? {
          ...post.author,
          displayName: profile.displayName ?? post.author.displayName,
          avatar: profile.avatar,
        }
      : post.author;
  const href = forumPostPath(post.id);
  const count = (
    <>
      <MessageCircle className="size-4" aria-hidden="true" />
      {post.stats.comments} 条评论
    </>
  );
  return (
    <ForumPostItem
      post={{
        ...post,
        authorUid: author.username,
        communityId: 'campus',
        publishedAt: localPostPublishedAt(post.createdAt),
        content: {
          kind: 'text',
          excerpt: markdownExcerpt(post.contentMarkdown.split('\n\n', 1)[0]),
        },
      }}
      author={author}
      authorHref={userProfilePath(author.username)}
      href={detail ? undefined : href}
      locked={locked}
      pinned={pinned}
      body={detail ? <PostMarkdown markdown={post.contentMarkdown} /> : undefined}
      discussion={
        detail ? (
          <a className="inline-flex items-center gap-2 hover:underline" href="#comments">
            {count}
          </a>
        ) : (
          <Link className="inline-flex items-center gap-2 hover:underline" to={`${href}#comments`}>
            {count}
          </Link>
        )
      }
    />
  );
};
