import type { Meta, StoryObj } from '@storybook/react';
import type * as React from 'react';

import { RichTextEditor } from '../rich-text-editor';

interface EditorPreviewProps {
  initialMarkdown?: string;
  narrow?: boolean;
  readOnly?: boolean;
}

const sampleMarkdown = [
  '# 写作时少一点打断',
  '',
  '把注意力留在**内容**本身，*格式*只在需要时出现。',
  '',
  '## 格式只是辅助',
  '',
  '- 选中文字后可以直接添加链接',
  '- 列表支持用 `Tab` 缩进',
  '- 代码块会自动保留空格',
  '',
  '> 好的编辑器应该让工具退到内容之后。',
  '',
  '更多能力可以查看 [Tiptap 文档](https://tiptap.dev/docs)。',
  '',
  '### 一个示例',
  '',
  '```tsx filename="Greeting.tsx" wrap',
  'export function Greeting({ name }: { name: string }) {',
  `  return <p>你好，\${name}，欢迎来到 WisePen 社区！</p>;`,
  '}',
  '```',
].join('\n');

const EditorPreview: React.FC<EditorPreviewProps> = ({
  initialMarkdown = '',
  narrow = false,
  readOnly = false,
}) => {
  return (
    <div className={`w-full ${narrow ? 'max-w-[22.5rem]' : 'max-w-3xl'}`}>
      <RichTextEditor
        id="rich-text-story-editor"
        initialMarkdown={initialMarkdown}
        readOnly={readOnly}
        onChange={() => undefined}
      />
    </div>
  );
};

const meta = {
  title: '共享组件/富文本编辑器',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => <EditorPreview initialMarkdown={sampleMarkdown} />,
};

export const Empty: Story = {
  render: () => <EditorPreview />,
};

export const NarrowEdit: Story = {
  render: () => <EditorPreview initialMarkdown={sampleMarkdown} narrow />,
};

export const NarrowReadOnly: Story = {
  render: () => <EditorPreview initialMarkdown={sampleMarkdown} narrow readOnly />,
};

export const ReadOnly: Story = {
  render: () => <EditorPreview initialMarkdown={sampleMarkdown} readOnly />,
};
