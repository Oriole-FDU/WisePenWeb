import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button } from '@wisepen/base-components/components/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wisepen/base-components/components/dialog';
import { Input } from '@wisepen/base-components/components/input';
import { Toggle } from '@wisepen/base-components/components/toggle';
import {
  Bold,
  Code2,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List as ListIcon,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react';
import * as React from 'react';

import styles from './rich-text-editor.module.scss';

export interface RichTextEditorProps {
  ariaDescribedBy?: string;
  ariaLabel?: string;
  id?: string;
  initialMarkdown?: string;
  invalid?: boolean;
  onChange: (markdown: string) => void;
  placeholder?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  ariaDescribedBy,
  ariaLabel = '正文',
  id = 'rich-text-editor',
  initialMarkdown = '',
  invalid = false,
  onChange,
  placeholder = '输入正文',
}) => {
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [linkUrl, setLinkUrl] = React.useState('');
  const [imageOpen, setImageOpen] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState('');
  const [imageAlt, setImageAlt] = React.useState('');
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      Image.configure({ allowBase64: false }),
      Markdown,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: initialMarkdown,
    contentType: 'markdown',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id,
        'aria-label': ariaLabel,
        ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getMarkdown());
    },
  });
  const active = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) =>
      currentEditor
        ? {
            bold: currentEditor.isActive('bold'),
            italic: currentEditor.isActive('italic'),
            strike: currentEditor.isActive('strike'),
            heading: currentEditor.isActive('heading', { level: 2 }),
            bulletList: currentEditor.isActive('bulletList'),
            orderedList: currentEditor.isActive('orderedList'),
            blockquote: currentEditor.isActive('blockquote'),
            codeBlock: currentEditor.isActive('codeBlock'),
            link: currentEditor.isActive('link'),
            canUndo: currentEditor.can().undo(),
            canRedo: currentEditor.can().redo(),
          }
        : null,
  });

  function openLinkDialog() {
    setLinkUrl(editor?.getAttributes('link').href ?? '');
    setLinkOpen(true);
  }

  function applyLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const href = linkUrl.trim();
    if (!editor || !href) return;
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    setLinkOpen(false);
  }

  function insertImage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const src = imageUrl.trim();
    if (!editor || !src) return;
    editor
      .chain()
      .focus()
      .setImage({ src, alt: imageAlt.trim() || undefined })
      .run();
    setImageUrl('');
    setImageAlt('');
    setImageOpen(false);
  }

  const toolbarButtonClass =
    'size-8 min-w-0 rounded-lg px-0 text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground';

  return (
    <>
      <div
        aria-invalid={invalid || undefined}
        className={`overflow-hidden rounded-lg border bg-white ${
          invalid ? 'border-destructive' : 'border-input'
        }`}
      >
        <div className="flex flex-wrap items-center gap-0.5 border-b bg-neutral-50/70 p-1.5">
          <Toggle
            size="sm"
            pressed={active?.bold ?? false}
            disabled={!editor}
            aria-label="加粗"
            title="加粗"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold aria-hidden="true" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={active?.italic ?? false}
            disabled={!editor}
            aria-label="斜体"
            title="斜体"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic aria-hidden="true" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={active?.strike ?? false}
            disabled={!editor}
            aria-label="删除线"
            title="删除线"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough aria-hidden="true" />
          </Toggle>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <Toggle
            size="sm"
            pressed={active?.heading ?? false}
            disabled={!editor}
            aria-label="二级标题"
            title="二级标题"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 aria-hidden="true" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={active?.bulletList ?? false}
            disabled={!editor}
            aria-label="无序列表"
            title="无序列表"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <ListIcon aria-hidden="true" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={active?.orderedList ?? false}
            disabled={!editor}
            aria-label="有序列表"
            title="有序列表"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered aria-hidden="true" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={active?.blockquote ?? false}
            disabled={!editor}
            aria-label="引用"
            title="引用"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote aria-hidden="true" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={active?.codeBlock ?? false}
            disabled={!editor}
            aria-label="代码块"
            title="代码块"
            className={toolbarButtonClass}
            onPressedChange={() => editor?.chain().focus().toggleCodeBlock().run()}
          >
            <Code2 aria-hidden="true" />
          </Toggle>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <Button
            type="button"
            variant={active?.link ? 'secondary' : 'ghost'}
            size="icon-sm"
            disabled={!editor}
            aria-label="插入链接"
            title="插入链接"
            onClick={openLinkDialog}
            className="rounded-lg text-muted-foreground"
          >
            <Link2 aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={!editor}
            aria-label="插入图片"
            title="插入图片"
            onClick={() => setImageOpen(true)}
            className="rounded-lg text-muted-foreground"
          >
            <ImagePlus aria-hidden="true" />
          </Button>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={!editor || !active?.canUndo}
            aria-label="撤销"
            title="撤销"
            onClick={() => editor?.chain().focus().undo().run()}
            className="rounded-lg text-muted-foreground"
          >
            <Undo2 aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={!editor || !active?.canRedo}
            aria-label="重做"
            title="重做"
            onClick={() => editor?.chain().focus().redo().run()}
            className="rounded-lg text-muted-foreground"
          >
            <Redo2 aria-hidden="true" />
          </Button>
        </div>
        <EditorContent editor={editor} className={styles.editor} />
      </div>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>插入链接</DialogTitle>
          </DialogHeader>
          <form onSubmit={applyLink} className="space-y-4">
            <Input
              value={linkUrl}
              placeholder="https://example.com"
              aria-label="链接地址"
              autoFocus
              onChange={(event) => setLinkUrl(event.target.value)}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLinkOpen(false)}>
                取消
              </Button>
              <Button type="submit" disabled={!linkUrl.trim()}>
                应用链接
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={imageOpen} onOpenChange={setImageOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>插入图片</DialogTitle>
          </DialogHeader>
          <form onSubmit={insertImage} className="space-y-4">
            <Input
              value={imageUrl}
              placeholder="图片地址 https://..."
              aria-label="图片地址"
              autoFocus
              onChange={(event) => setImageUrl(event.target.value)}
            />
            <Input
              value={imageAlt}
              placeholder="图片描述（可选）"
              aria-label="图片描述"
              onChange={(event) => setImageAlt(event.target.value)}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setImageOpen(false)}>
                取消
              </Button>
              <Button type="submit" disabled={!imageUrl.trim()}>
                插入图片
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
