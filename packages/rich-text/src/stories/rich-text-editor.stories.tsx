import type { Meta, StoryObj } from '@storybook/react';
import type * as React from 'react';

import { RichTextEditor } from '../rich-text-editor';

interface EditorPreviewProps {
  frame?: 'card' | 'plain';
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
  frame,
  initialMarkdown = '',
  narrow = false,
  readOnly = false,
}) => {
  return (
    <div className={`w-full ${narrow ? 'max-w-[22.5rem]' : 'max-w-3xl'}`}>
      <RichTextEditor
        frame={frame}
        id="rich-text-story-editor"
        initialMarkdown={initialMarkdown}
        readOnly={readOnly}
        onChange={() => undefined}
      />
    </div>
  );
};

interface StoryArgs {
  frame?: 'card' | 'plain';
  narrow?: boolean;
  readOnly?: boolean;
}

const meta = {
  title: '共享组件/富文本编辑器',
  parameters: { layout: 'padded' },
  args: { frame: 'card', narrow: false, readOnly: false },
  argTypes: {
    frame: {
      control: 'inline-radio',
      options: ['card', 'plain'],
    },
    narrow: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
  render: (args: StoryArgs) => <EditorPreview initialMarkdown={sampleMarkdown} {...args} />,
} satisfies Meta<StoryArgs>;
export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {};

export const Empty: Story = {
  render: (args) => <EditorPreview {...args} />,
};

export const NarrowEdit: Story = {
  args: { frame: 'plain', narrow: true },
};

export const NarrowReadOnly: Story = {
  args: { frame: 'plain', narrow: true, readOnly: true },
};

export const ReadOnly: Story = {
  args: { frame: 'plain', readOnly: true },
};

export const Plain: Story = {
  args: { frame: 'plain' },
};
