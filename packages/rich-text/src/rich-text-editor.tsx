import CodeBlockExtension from '@tiptap/extension-code-block';
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { TextSelection } from '@tiptap/pm/state';
import type { ReactNodeViewProps } from '@tiptap/react';
import {
  EditorContent,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  useEditorState,
} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button } from '@wisepen/base-components/components/button';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockHighlighted,
  CodeBlockTitle,
} from '@wisepen/base-components/components/code-block';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@wisepen/base-components/components/combobox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wisepen/base-components/components/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@wisepen/base-components/components/drawer';
import { Field, FieldLabel } from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@wisepen/base-components/components/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@wisepen/base-components/components/table';
import { Textarea } from '@wisepen/base-components/components/textarea';
import { Toggle } from '@wisepen/base-components/components/toggle';
import { ToggleGroup, ToggleGroupItem } from '@wisepen/base-components/components/toggle-group';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@wisepen/base-components/components/tooltip';
import {
  Bold,
  Code,
  Code2,
  Download,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Info,
  Italic,
  Link2,
  List as ListIcon,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Settings2,
  Strikethrough,
  Terminal,
  Undo2,
  WrapText,
  X,
} from 'lucide-react';
import * as React from 'react';

import {
  CODE_LANGUAGE_OPTIONS,
  getCodeDownloadFilename,
  getCodeLanguageLabel,
  matchesCodeLanguage,
  normalizeCodeLanguage,
  parseCodeBlockInfo,
  serializeCodeBlockInfo,
} from './code-block-metadata';
import styles from './rich-text-editor.module.scss';

export interface RichTextEditorProps {
  ariaDescribedBy?: string;
  ariaLabel?: string;
  frame?: 'card' | 'plain';
  id?: string;
  initialMarkdown?: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  previewLines?: number;
  readOnly?: boolean;
}

interface ToolbarToggleProps {
  children: React.ReactNode;
  disabled?: boolean;
  label: string;
  onPressedChange: () => void;
  pressed: boolean;
}

interface ToolbarButtonProps {
  active?: boolean;
  children: React.ReactNode;
  compact?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}

interface FormatSheetToggleProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  label: string;
  onPressedChange: () => void;
  pressed?: boolean;
}

interface MarkdownCodeBlockNodeViewProps {
  editor: ReactNodeViewProps['editor'];
  node: ReactNodeViewProps['node'];
  updateAttributes: ReactNodeViewProps['updateAttributes'];
}

const toolbarButtonClass =
  'size-8 min-w-0 rounded-lg px-0 text-muted-foreground hover:bg-muted aria-pressed:bg-neutral-200/90 aria-pressed:text-foreground aria-pressed:hover:bg-neutral-200';

const ToolbarToggle: React.FC<ToolbarToggleProps> = ({
  children,
  disabled = false,
  label,
  onPressedChange,
  pressed,
}) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Toggle
          size="sm"
          pressed={pressed}
          disabled={disabled}
          aria-label={label}
          className={toolbarButtonClass}
          onPressedChange={onPressedChange}
        />
      }
    >
      {children}
    </TooltipTrigger>
    <TooltipContent side="bottom" sideOffset={4}>
      {label}
    </TooltipContent>
  </Tooltip>
);

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  active = false,
  children,
  compact = false,
  disabled = false,
  label,
  onClick,
}) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          type="button"
          variant={active ? 'secondary' : 'ghost'}
          size={compact ? 'icon-xs' : 'icon-sm'}
          disabled={disabled}
          aria-label={label}
          onClick={onClick}
          className={
            active
              ? 'rounded-lg bg-neutral-200/90 text-foreground hover:bg-neutral-200'
              : 'rounded-lg text-muted-foreground hover:bg-muted'
          }
        />
      }
    >
      {children}
    </TooltipTrigger>
    <TooltipContent side="bottom" sideOffset={4}>
      {label}
    </TooltipContent>
  </Tooltip>
);

const formatSheetToggleClass =
  'h-11 w-full min-w-0 rounded-lg px-2 text-xs font-normal aria-pressed:border-neutral-300 aria-pressed:bg-neutral-200/90 aria-pressed:text-foreground';

const FormatSheetToggle: React.FC<FormatSheetToggleProps> = ({
  children,
  className = '',
  disabled = false,
  label,
  onPressedChange,
  pressed = false,
}) => (
  <Toggle
    variant="outline"
    size="lg"
    pressed={pressed}
    disabled={disabled}
    aria-label={label}
    className={`${formatSheetToggleClass} ${className}`}
    onPressedChange={onPressedChange}
  >
    {children}
  </Toggle>
);

function readStringAttribute(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function downloadCodeBlock(value: string, filename: string) {
  const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

const TERMINAL_FILENAME_PATTERN = /terminal|终端/i;
const CONTINUABLE_BLOCK_TYPES = ['paragraph', 'heading'];

type EditorMode = 'rich' | 'markdown';

interface MarkdownSyntaxHelpItem {
  result: React.ReactNode;
  syntax: string;
}

const MARKDOWN_SYNTAX_HELP: MarkdownSyntaxHelpItem[] = [
  { syntax: '*斜体*', result: <em>斜体</em> },
  { syntax: '**加粗**', result: <strong>加粗</strong> },
  { syntax: '~~删除线~~', result: <s>删除线</s> },
  {
    syntax: '`行内代码`',
    result: <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">行内代码</code>,
  },
  { syntax: '# 一级标题', result: <span className="text-base font-semibold">一级标题</span> },
  { syntax: '## 二级标题', result: <span className="text-[15px] font-semibold">二级标题</span> },
  { syntax: '### 三级标题', result: <span className="text-sm font-semibold">三级标题</span> },
  { syntax: '- 列表项', result: <span>• 列表项</span> },
  { syntax: '1. 列表项', result: <span>1. 列表项</span> },
  {
    syntax: '> 引用',
    result: <span className="border-l-2 border-border pl-2 text-muted-foreground">引用</span>,
  },
  {
    syntax: '[链接文字](https://example.com)',
    result: <span className="underline underline-offset-2">链接文字</span>,
  },
  { syntax: '![图片描述](https://...)', result: <span>图片</span> },
  { syntax: '```ts', result: <span>代码块</span> },
  { syntax: '---', result: <span className="block h-px w-16 bg-border" /> },
];

const MarkdownCodeBlockNodeView: React.FC<MarkdownCodeBlockNodeViewProps> = ({
  editor,
  node,
  updateAttributes,
}) => {
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const fieldId = React.useId();
  const isEditable = editor.isEditable;
  const language = readStringAttribute(node.attrs.language);
  const filename = readStringAttribute(node.attrs.filename);
  const wrap = node.attrs.wrap === true;
  const normalizedLanguage = normalizeCodeLanguage(language);
  const selectedLanguage = normalizedLanguage || 'text';
  const languageLabel = language ? getCodeLanguageLabel(language) : 'text';
  const headerLabel = filename || languageLabel;
  const isTerminalFilename = TERMINAL_FILENAME_PATTERN.test(filename.trim());
  const languageOptions =
    normalizedLanguage &&
    !CODE_LANGUAGE_OPTIONS.some((option) => option.value === normalizedLanguage)
      ? [
          { value: normalizedLanguage, label: getCodeLanguageLabel(language) },
          ...CODE_LANGUAGE_OPTIONS,
        ]
      : CODE_LANGUAGE_OPTIONS;
  const selectedLanguageOption = languageOptions.find(
    (option) => option.value === selectedLanguage
  ) ?? {
    label: 'text',
    value: 'text',
  };

  function finishSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsOpen(false);
  }

  return (
    <NodeViewWrapper className="my-3">
      <CodeBlock>
        <CodeBlockHeader>
          <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            {isTerminalFilename ? (
              <Terminal aria-hidden="true" className="size-3.5 shrink-0" />
            ) : filename ? (
              <FileCode2 aria-hidden="true" className="size-3.5 shrink-0" />
            ) : (
              <Code2 aria-hidden="true" className="size-3.5 shrink-0" />
            )}
            <CodeBlockTitle className="text-muted-foreground">{headerLabel}</CodeBlockTitle>
          </span>
          <CodeBlockActions>
            <Button
              type="button"
              variant={wrap ? 'secondary' : 'ghost'}
              size="icon-xs"
              className="size-[26px] [&_svg]:size-3.5"
              aria-label="自动换行"
              aria-pressed={wrap}
              title="自动换行"
              onClick={() => updateAttributes({ wrap: !wrap })}
            >
              <WrapText aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="size-[26px] [&_svg]:size-3.5"
              aria-label="下载代码"
              title="下载代码"
              onClick={() =>
                downloadCodeBlock(node.textContent, getCodeDownloadFilename(language, filename))
              }
            >
              <Download aria-hidden="true" />
            </Button>
            {isEditable ? (
              <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      className="size-[26px] [&_svg]:size-3.5"
                      aria-label="代码块设置"
                      title="代码块设置"
                    />
                  }
                >
                  <Settings2 aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent align="end" side="bottom" sideOffset={6} className="w-80">
                  <PopoverHeader>
                    <PopoverTitle>代码块设置</PopoverTitle>
                  </PopoverHeader>
                  <form onSubmit={finishSettings} className="grid gap-3">
                    <Field className="gap-1.5">
                      <FieldLabel htmlFor={`${fieldId}-language`}>语言</FieldLabel>
                      <Combobox
                        items={languageOptions}
                        value={selectedLanguageOption}
                        filter={matchesCodeLanguage}
                        itemToStringLabel={(option) => option.label}
                        itemToStringValue={(option) => option.value}
                        onValueChange={(option) => {
                          if (option) updateAttributes({ language: option.value });
                        }}
                      >
                        <ComboboxInput
                          id={`${fieldId}-language`}
                          className="w-full"
                          placeholder="搜索语言"
                          showClear={false}
                          onKeyDown={(event) => {
                            if (
                              event.key === 'Enter' &&
                              event.currentTarget.getAttribute('aria-expanded') !== 'true'
                            ) {
                              event.preventDefault();
                              event.currentTarget.form?.requestSubmit();
                            }
                          }}
                        />
                        <ComboboxContent>
                          <ComboboxList>
                            {(option) => (
                              <ComboboxItem key={option.value} value={option}>
                                <span>{option.label}</span>
                                <span className="ms-auto font-mono text-xs text-muted-foreground">
                                  {option.value}
                                </span>
                              </ComboboxItem>
                            )}
                          </ComboboxList>
                          <ComboboxEmpty>没有匹配的语言</ComboboxEmpty>
                        </ComboboxContent>
                      </Combobox>
                    </Field>
                    <Field className="gap-1.5">
                      <FieldLabel htmlFor={`${fieldId}-filename`}>文件名</FieldLabel>
                      <Input
                        id={`${fieldId}-filename`}
                        name="filename"
                        value={filename}
                        maxLength={120}
                        placeholder="例如：hello-world.tsx"
                        onChange={(event) =>
                          updateAttributes({ filename: event.target.value || null })
                        }
                      />
                    </Field>
                    <div className="flex justify-end gap-2 pt-1">
                      <Button type="submit" size="xs">
                        完成
                      </Button>
                    </div>
                  </form>
                </PopoverContent>
              </Popover>
            ) : null}
            <CodeBlockCopyButton
              size="icon-xs"
              className="size-[26px] [&_svg]:size-3.5"
              value={node.textContent}
            />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap={wrap} className="min-h-20" tabIndex={-1}>
          <span className={`relative block min-h-14 ${wrap ? 'w-full min-w-0' : 'min-w-max'}`}>
            <CodeBlockHighlighted aria-hidden="true" language={language} value={node.textContent} />
            <NodeViewContent<'span'>
              as="span"
              className={styles.codeBlockEditor}
              spellCheck={false}
              style={{ whiteSpace: wrap ? 'pre-wrap' : 'pre' }}
            />
          </span>
        </CodeBlockContent>
      </CodeBlock>
    </NodeViewWrapper>
  );
};

const MarkdownCodeBlock = CodeBlockExtension.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      filename: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-filename'),
        renderHTML: (attributes) =>
          attributes.filename ? { 'data-filename': attributes.filename } : {},
      },
      meta: {
        default: null,
        rendered: false,
      },
      wrap: {
        default: false,
        parseHTML: (element) => element.hasAttribute('data-wrap'),
        renderHTML: (attributes) => (attributes.wrap ? { 'data-wrap': '' } : {}),
      },
    };
  },

  parseMarkdown(token, helpers) {
    const raw = token.raw ?? '';
    if (!raw.startsWith('```') && !raw.startsWith('~~~') && token.codeBlockStyle !== 'indented') {
      return [];
    }

    const attributes = parseCodeBlockInfo(token.lang ?? '');
    return helpers.createNode(
      'codeBlock',
      attributes,
      token.text ? [helpers.createTextNode(token.text)] : []
    );
  },

  renderMarkdown(node, helpers) {
    const info = serializeCodeBlockInfo(node.attrs ?? {});
    if (!node.content) return `\`\`\`${info}\n\n\`\`\``;
    return [`\`\`\`${info}`, helpers.renderChildren(node.content), '```'].join('\n');
  },

  addNodeView() {
    return ReactNodeViewRenderer(MarkdownCodeBlockNodeView, { contentDOMElementTag: 'span' });
  },
});

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  ariaDescribedBy,
  ariaLabel = '正文',
  frame,
  id = 'rich-text-editor',
  initialMarkdown = '',
  onChange,
  placeholder = '输入正文',
  previewLines,
  readOnly = false,
}) => {
  const [mode, setMode] = React.useState<EditorMode>('rich');
  const [sourceMarkdown, setSourceMarkdown] = React.useState(initialMarkdown);
  const [sourceHistory, setSourceHistory] = React.useState<{
    redo: string[];
    undo: string[];
  }>({ redo: [], undo: [] });
  const sourceEditGroupRef = React.useRef<{ at: number; inputType: string } | null>(null);
  const [formatOpen, setFormatOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [linkUrl, setLinkUrl] = React.useState('');
  const [imageOpen, setImageOpen] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState('');
  const [imageAlt, setImageAlt] = React.useState('');
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true },
        trailingNode: false,
      }),
      MarkdownCodeBlock.configure({ enableTabIndentation: true, tabSize: 2 }),
      Image.configure({ allowBase64: false }),
      Markdown,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: initialMarkdown,
    contentType: 'markdown',
    editable: !readOnly,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id,
        'aria-label': ariaLabel,
        ...(readOnly ? { 'aria-readonly': 'true' } : {}),
        ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
      },
      handleDOMEvents: {
        mousedown: (view, event) => {
          if (readOnly || event.button !== 0 || event.target !== view.dom) return false;

          event.preventDefault();
          const lastNode = view.state.doc.lastChild;
          if (!lastNode || !CONTINUABLE_BLOCK_TYPES.includes(lastNode.type.name)) {
            return true;
          }

          view.dispatch(view.state.tr.setSelection(TextSelection.atEnd(view.state.doc)));
          view.focus();
          return true;
        },
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const nextMarkdown = currentEditor.getMarkdown();
      setSourceMarkdown(nextMarkdown);
      onChange(nextMarkdown);
    },
  });
  React.useEffect(() => {
    editor?.setEditable(!readOnly, false);
  }, [editor, readOnly]);
  const appendSnapshot = useEditorState({
    editor,
    selector: ({ editor: currentEditor, transactionNumber }) => ({
      lastNodeType: currentEditor?.state.doc.lastChild?.type.name ?? null,
      transactionNumber,
    }),
  });
  const lastNodeType =
    editor?.state.doc.lastChild?.type.name ?? appendSnapshot?.lastNodeType ?? null;
  const hasCardFrame = (frame ?? (readOnly ? 'plain' : 'card')) === 'card';
  const isMarkdownMode = !readOnly && mode === 'markdown';
  const showAppendTrigger =
    !readOnly &&
    !isMarkdownMode &&
    Boolean(lastNodeType && !CONTINUABLE_BLOCK_TYPES.includes(lastNodeType));
  const active = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      if (!currentEditor) return null;
      const { from, to } = currentEditor.state.selection;
      return {
        paragraph:
          currentEditor.isActive('paragraph') &&
          !currentEditor.isActive('bulletList') &&
          !currentEditor.isActive('orderedList') &&
          !currentEditor.isActive('blockquote'),
        bold: currentEditor.isActive('bold'),
        italic: currentEditor.isActive('italic'),
        strike: currentEditor.isActive('strike'),
        code: currentEditor.isActive('code'),
        heading1: currentEditor.isActive('heading', { level: 1 }),
        heading2: currentEditor.isActive('heading', { level: 2 }),
        heading3: currentEditor.isActive('heading', { level: 3 }),
        bulletList: currentEditor.isActive('bulletList'),
        orderedList: currentEditor.isActive('orderedList'),
        blockquote: currentEditor.isActive('blockquote'),
        codeBlock: currentEditor.isActive('codeBlock'),
        link: currentEditor.isActive('link'),
        hasTextSelection:
          from !== to && currentEditor.state.doc.textBetween(from, to, ' ').trim().length > 0,
        canUndo: currentEditor.can().undo(),
        canRedo: currentEditor.can().redo(),
      };
    },
  });

  function openLinkDialog() {
    if (!editor || (!active?.hasTextSelection && !active?.link)) return;
    setLinkUrl(editor?.getAttributes('link').href ?? '');
    setLinkOpen(true);
  }

  function openLinkFromSheet() {
    setFormatOpen(false);
    openLinkDialog();
  }

  function openImageFromSheet() {
    setFormatOpen(false);
    setImageOpen(true);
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

  function appendParagraph() {
    if (!editor || readOnly) return;
    editor
      .chain()
      .insertContentAt(editor.state.doc.content.size, { type: 'paragraph' })
      .focus('end')
      .run();
  }

  function switchMode(nextMode: EditorMode) {
    if (nextMode === mode) return;

    if (nextMode === 'markdown') {
      if (editor) setSourceMarkdown(editor.getMarkdown());
      setSourceHistory({ redo: [], undo: [] });
      sourceEditGroupRef.current = null;
      setMode('markdown');
      return;
    }

    if (editor) {
      editor.commands.setContent(sourceMarkdown, {
        contentType: 'markdown',
        emitUpdate: false,
      });
    }
    setSourceHistory({ redo: [], undo: [] });
    sourceEditGroupRef.current = null;
    setMode('rich');
  }

  function updateSourceMarkdown(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const nextMarkdown = event.target.value;
    if (nextMarkdown === sourceMarkdown) return;

    const now = Date.now();
    const inputType =
      event.nativeEvent instanceof InputEvent ? event.nativeEvent.inputType : 'input';
    const currentGroup = sourceEditGroupRef.current;
    const shouldCoalesce = currentGroup?.inputType === inputType && now - currentGroup.at < 700;

    if (!shouldCoalesce) {
      setSourceHistory((current) => ({
        redo: [],
        undo: [...current.undo.slice(-99), sourceMarkdown],
      }));
    }
    sourceEditGroupRef.current = { at: now, inputType };
    setSourceMarkdown(nextMarkdown);
    onChange(nextMarkdown);
  }

  function undoSourceMarkdown() {
    const previous = sourceHistory.undo.at(-1);
    if (previous === undefined) return;

    sourceEditGroupRef.current = null;
    setSourceHistory((current) => ({
      redo: [...current.redo, sourceMarkdown],
      undo: current.undo.slice(0, -1),
    }));
    setSourceMarkdown(previous);
    onChange(previous);
  }

  function redoSourceMarkdown() {
    const next = sourceHistory.redo.at(-1);
    if (next === undefined) return;

    sourceEditGroupRef.current = null;
    setSourceHistory((current) => ({
      redo: current.redo.slice(0, -1),
      undo: [...current.undo.slice(-99), sourceMarkdown],
    }));
    setSourceMarkdown(next);
    onChange(next);
  }

  function handleSourceKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey)) return;

    const key = event.key.toLowerCase();
    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) redoSourceMarkdown();
      else undoSourceMarkdown();
      return;
    }

    if (key === 'y') {
      event.preventDefault();
      redoSourceMarkdown();
    }
  }

  return (
    <TooltipProvider delay={500}>
      <div
        data-readonly={readOnly ? 'true' : undefined}
        className="@container"
        style={
          previewLines
            ? ({ '--rich-text-preview-lines': previewLines } as React.CSSProperties)
            : undefined
        }
      >
        <div
          className={
            [
              !readOnly || hasCardFrame ? 'overflow-clip' : '',
              hasCardFrame
                ? 'bg-transparent @[40rem]:rounded-lg @[40rem]:border @[40rem]:border-input @[40rem]:bg-white'
                : '',
            ]
              .filter(Boolean)
              .join(' ') || undefined
          }
        >
          {!readOnly ? (
            <div className="flex flex-nowrap items-center gap-0.5 border-b bg-neutral-50/70 p-1.5">
              <ToggleGroup
                value={[mode]}
                onValueChange={(value) => {
                  const nextMode = value[0];
                  if (nextMode === 'markdown' || nextMode === 'rich') {
                    switchMode(nextMode);
                  }
                }}
                variant="outline"
                size="default"
                spacing={0}
                aria-label="正文编辑模式"
                className="shrink-0 rounded-[4px] bg-neutral-100/70"
              >
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <ToggleGroupItem
                        value="rich"
                        aria-label="正常编辑"
                        className={`${styles.modeSerif} ${styles.modeGroupStart} aria-pressed:bg-neutral-200/40 aria-pressed:text-foreground`}
                      />
                    }
                  >
                    T
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={4}>
                    正常编辑
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <ToggleGroupItem
                        value="markdown"
                        aria-label="Markdown 编辑"
                        className={`${styles.modeMono} ${styles.modeGroupEnd} aria-pressed:bg-neutral-200/40 aria-pressed:text-foreground`}
                      />
                    }
                  >
                    md
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={4}>
                    Markdown 编辑
                  </TooltipContent>
                </Tooltip>
              </ToggleGroup>
              <span
                aria-hidden="true"
                className="mr-1 ml-2 hidden h-5 w-px bg-border @[40rem]:block"
              />
              <div
                className={
                  mode === 'rich'
                    ? 'hidden items-center gap-0.5 @[40rem]:flex @[40rem]:flex-wrap'
                    : 'hidden'
                }
              >
                <ToolbarToggle
                  pressed={active?.bold ?? false}
                  disabled={!editor}
                  label="加粗"
                  onPressedChange={() => editor?.chain().focus().toggleBold().run()}
                >
                  <Bold aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.italic ?? false}
                  disabled={!editor}
                  label="斜体"
                  onPressedChange={() => editor?.chain().focus().toggleItalic().run()}
                >
                  <Italic aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.strike ?? false}
                  disabled={!editor}
                  label="删除线"
                  onPressedChange={() => editor?.chain().focus().toggleStrike().run()}
                >
                  <Strikethrough aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.code ?? false}
                  disabled={!editor}
                  label="行内代码"
                  onPressedChange={() => editor?.chain().focus().toggleCode().run()}
                >
                  <Code aria-hidden="true" />
                </ToolbarToggle>
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
                <ToolbarToggle
                  pressed={active?.heading1 ?? false}
                  disabled={!editor}
                  label="一级标题"
                  onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                >
                  <Heading1 aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.heading2 ?? false}
                  disabled={!editor}
                  label="二级标题"
                  onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                >
                  <Heading2 aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.heading3 ?? false}
                  disabled={!editor}
                  label="三级标题"
                  onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                >
                  <Heading3 aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.bulletList ?? false}
                  disabled={!editor}
                  label="无序列表"
                  onPressedChange={() => editor?.chain().focus().toggleBulletList().run()}
                >
                  <ListIcon aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.orderedList ?? false}
                  disabled={!editor}
                  label="有序列表"
                  onPressedChange={() => editor?.chain().focus().toggleOrderedList().run()}
                >
                  <ListOrdered aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.blockquote ?? false}
                  disabled={!editor}
                  label="引用"
                  onPressedChange={() => editor?.chain().focus().toggleBlockquote().run()}
                >
                  <Quote aria-hidden="true" />
                </ToolbarToggle>
                <ToolbarToggle
                  pressed={active?.codeBlock ?? false}
                  disabled={!editor}
                  label="代码块"
                  onPressedChange={() => editor?.chain().focus().toggleCodeBlock().run()}
                >
                  <Code2 aria-hidden="true" />
                </ToolbarToggle>
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
                <ToolbarButton
                  active={active?.link ?? false}
                  disabled={!editor || (!active?.hasTextSelection && !active?.link)}
                  label={active?.link ? '编辑链接' : '插入链接'}
                  onClick={openLinkDialog}
                >
                  <Link2 aria-hidden="true" />
                </ToolbarButton>
                <ToolbarButton
                  disabled={!editor}
                  label="插入图片"
                  onClick={() => setImageOpen(true)}
                >
                  <ImagePlus aria-hidden="true" />
                </ToolbarButton>
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
                <ToolbarButton
                  disabled={!editor || !active?.canUndo}
                  label="撤销"
                  onClick={() => editor?.chain().focus().undo().run()}
                >
                  <Undo2 aria-hidden="true" />
                </ToolbarButton>
                <ToolbarButton
                  disabled={!editor || !active?.canRedo}
                  label="重做"
                  onClick={() => editor?.chain().focus().redo().run()}
                >
                  <Redo2 aria-hidden="true" />
                </ToolbarButton>
              </div>
              {mode === 'markdown' ? (
                <div className="hidden items-center gap-0.5 @[40rem]:flex">
                  <ToolbarButton
                    disabled={sourceHistory.undo.length === 0}
                    label="撤销"
                    onClick={undoSourceMarkdown}
                  >
                    <Undo2 aria-hidden="true" />
                  </ToolbarButton>
                  <ToolbarButton
                    disabled={sourceHistory.redo.length === 0}
                    label="重做"
                    onClick={redoSourceMarkdown}
                  >
                    <Redo2 aria-hidden="true" />
                  </ToolbarButton>
                </div>
              ) : null}
              <div className="flex items-center gap-0.5 @[40rem]:hidden">
                {mode === 'markdown' ? (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="撤销"
                      disabled={sourceHistory.undo.length === 0}
                      className="rounded-lg text-muted-foreground"
                      onClick={undoSourceMarkdown}
                    >
                      <Undo2 aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="重做"
                      disabled={sourceHistory.redo.length === 0}
                      className="rounded-lg text-muted-foreground"
                      onClick={redoSourceMarkdown}
                    >
                      <Redo2 aria-hidden="true" />
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="撤销"
                      disabled={!editor || !active?.canUndo}
                      className="rounded-lg text-muted-foreground"
                      onClick={() => editor?.chain().focus().undo().run()}
                    >
                      <Undo2 aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="重做"
                      disabled={!editor || !active?.canRedo}
                      className="rounded-lg text-muted-foreground"
                      onClick={() => editor?.chain().focus().redo().run()}
                    >
                      <Redo2 aria-hidden="true" />
                    </Button>
                  </>
                )}
              </div>
              <div className="ml-auto shrink-0">
                <ToolbarButton compact label="编辑帮助" onClick={() => setHelpOpen(true)}>
                  <Info aria-hidden="true" className="size-3.5" />
                </ToolbarButton>
              </div>
            </div>
          ) : null}
          {isMarkdownMode ? (
            <Textarea
              value={sourceMarkdown}
              aria-label="Markdown 正文"
              spellCheck={false}
              placeholder={placeholder}
              className="min-h-[220px] resize-y rounded-none border-0 bg-transparent px-4 py-4 font-mono text-[13px] leading-6 shadow-none focus-visible:border-transparent focus-visible:ring-0 md:text-[13px]"
              onBlur={() => {
                sourceEditGroupRef.current = null;
              }}
              onChange={updateSourceMarkdown}
              onKeyDown={handleSourceKeyDown}
            />
          ) : null}
          <div className={isMarkdownMode ? 'hidden' : undefined}>
            <EditorContent
              editor={editor}
              className={`${styles.editor} ${readOnly && !hasCardFrame ? styles.readonly : ''} ${
                previewLines ? styles.previewLines : ''
              } ${showAppendTrigger ? styles.withAppend : ''}`}
            />
            {showAppendTrigger ? (
              <div className="px-4 pb-1">
                <Button
                  type="button"
                  variant="ghost"
                  aria-label="在末尾继续编辑"
                  className="h-7 w-full cursor-text rounded-none bg-transparent p-0 text-transparent hover:bg-transparent hover:text-transparent active:translate-y-0"
                  onClick={appendParagraph}
                />
              </div>
            ) : null}
          </div>
          {!readOnly && !isMarkdownMode ? (
            <div className="sticky bottom-0 z-20 flex items-center justify-end border-t bg-neutral-50/95 p-1.5 backdrop-blur-sm @[40rem]:hidden">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="打开格式面板"
                disabled={!editor}
                className="h-9 gap-1.5 rounded-lg bg-white px-3 shadow-none"
                onClick={() => setFormatOpen(true)}
              >
                <span className="font-serif text-sm leading-none font-semibold">Aa</span>
                <span className="text-xs">格式</span>
              </Button>
            </div>
          ) : null}
        </div>

        <Drawer open={formatOpen} onOpenChange={setFormatOpen} showSwipeHandle>
          <DrawerContent className="max-h-[min(82dvh,34rem)] bg-white sm:mx-auto sm:max-w-[22.5rem]">
            <DrawerHeader className="flex-row items-center justify-between px-4 pt-2 pb-2">
              <DrawerTitle>格式</DrawerTitle>
              <DrawerClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="关闭格式面板"
                    className="-mr-1 rounded-lg text-muted-foreground"
                  />
                }
              >
                <X aria-hidden="true" />
              </DrawerClose>
            </DrawerHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="space-y-5">
                <section aria-label="文字格式" className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">文字</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    <FormatSheetToggle
                      pressed={active?.bold ?? false}
                      disabled={!editor}
                      label="加粗"
                      onPressedChange={() => editor?.chain().toggleBold().run()}
                    >
                      <Bold aria-hidden="true" />
                      <span>加粗</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.italic ?? false}
                      disabled={!editor}
                      label="斜体"
                      onPressedChange={() => editor?.chain().toggleItalic().run()}
                    >
                      <Italic aria-hidden="true" />
                      <span>斜体</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.strike ?? false}
                      disabled={!editor}
                      label="删除线"
                      onPressedChange={() => editor?.chain().toggleStrike().run()}
                    >
                      <Strikethrough aria-hidden="true" />
                      <span>删除线</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.code ?? false}
                      disabled={!editor}
                      label="行内代码"
                      onPressedChange={() => editor?.chain().toggleCode().run()}
                    >
                      <Code aria-hidden="true" />
                      <span>行内代码</span>
                    </FormatSheetToggle>
                  </div>
                </section>

                <section aria-label="段落格式" className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">段落</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <FormatSheetToggle
                      pressed={active?.paragraph ?? false}
                      disabled={!editor}
                      label="正文"
                      onPressedChange={() => editor?.chain().setParagraph().run()}
                    >
                      <Pilcrow aria-hidden="true" />
                      <span>正文</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.heading1 ?? false}
                      disabled={!editor}
                      label="一级标题"
                      onPressedChange={() => editor?.chain().toggleHeading({ level: 1 }).run()}
                    >
                      <Heading1 aria-hidden="true" />
                      <span>一级标题</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.heading2 ?? false}
                      disabled={!editor}
                      label="二级标题"
                      onPressedChange={() => editor?.chain().toggleHeading({ level: 2 }).run()}
                    >
                      <Heading2 aria-hidden="true" />
                      <span>二级标题</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.heading3 ?? false}
                      disabled={!editor}
                      label="三级标题"
                      onPressedChange={() => editor?.chain().toggleHeading({ level: 3 }).run()}
                    >
                      <Heading3 aria-hidden="true" />
                      <span>三级标题</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.bulletList ?? false}
                      disabled={!editor}
                      label="无序列表"
                      onPressedChange={() => editor?.chain().toggleBulletList().run()}
                    >
                      <ListIcon aria-hidden="true" />
                      <span>无序列表</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.orderedList ?? false}
                      disabled={!editor}
                      label="有序列表"
                      onPressedChange={() => editor?.chain().toggleOrderedList().run()}
                    >
                      <ListOrdered aria-hidden="true" />
                      <span>有序列表</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.blockquote ?? false}
                      disabled={!editor}
                      label="引用"
                      onPressedChange={() => editor?.chain().toggleBlockquote().run()}
                    >
                      <Quote aria-hidden="true" />
                      <span>引用</span>
                    </FormatSheetToggle>
                    <FormatSheetToggle
                      pressed={active?.codeBlock ?? false}
                      disabled={!editor}
                      label="代码块"
                      onPressedChange={() => editor?.chain().toggleCodeBlock().run()}
                    >
                      <Code2 aria-hidden="true" />
                      <span>代码块</span>
                    </FormatSheetToggle>
                  </div>
                </section>

                <section aria-label="插入内容" className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">插入</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Button
                      type="button"
                      variant={active?.link ? 'secondary' : 'outline'}
                      size="lg"
                      disabled={!editor || (!active?.hasTextSelection && !active?.link)}
                      aria-label={active?.link ? '编辑链接' : '插入链接'}
                      className="h-11 w-full min-w-0 gap-2 rounded-lg text-sm font-normal shadow-none"
                      onClick={openLinkFromSheet}
                    >
                      <Link2 aria-hidden="true" />
                      <span>{active?.link ? '编辑链接' : '插入链接'}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      disabled={!editor}
                      aria-label="插入图片"
                      className="h-11 w-full min-w-0 gap-2 rounded-lg text-sm font-normal shadow-none"
                      onClick={openImageFromSheet}
                    >
                      <ImagePlus aria-hidden="true" />
                      <span>插入图片</span>
                    </Button>
                  </div>
                </section>
              </div>
            </div>
          </DrawerContent>
        </Drawer>

        <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>编辑帮助</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="leading-6">
                写作时可以直接输入 Markdown 语法来设置格式，无需点击工具栏；也可以切换到 Markdown
                模式编辑文本。
              </p>
              <div className="space-y-2">
                <p className="text-xs font-medium">Markdown 语法参考：</p>
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow>
                      <TableHead>键入此内容</TableHead>
                      <TableHead>效果</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MARKDOWN_SYNTAX_HELP.map((item) => (
                      <TableRow key={item.syntax}>
                        <TableCell className="whitespace-normal">
                          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs break-all">
                            {item.syntax}
                          </code>
                        </TableCell>
                        <TableCell className="whitespace-normal">{item.result}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>{active?.link ? '编辑链接' : '插入链接'}</DialogTitle>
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
      </div>
    </TooltipProvider>
  );
};
