import type { Meta, StoryObj } from '@storybook/react';

import { MediaAttachmentCard, type MediaAttachmentStatus } from '../media-attachment';
import type { MediaItem } from '../media-item';

const previewSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#111827" />
        <stop offset="1" stop-color="#2563eb" />
      </linearGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#background)" />
    <circle cx="1270" cy="180" r="250" fill="rgba(255,255,255,0.12)" />
    <text x="120" y="400" fill="white" font-family="system-ui, sans-serif" font-size="104" font-weight="700">Media Attachment</text>
    <text x="124" y="500" fill="rgba(255,255,255,0.8)" font-family="system-ui, sans-serif" font-size="42">16:9 · 缩略图 · 操作层</text>
  </svg>
`;

const sampleItem: MediaItem = {
  id: 'attachment-sample',
  name: '媒体附件示例.png',
  type: 'image/png',
  size: 1_280_000,
  kind: 'image',
  previewUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvg)}`,
};

interface AttachmentStoryArgs {
  status: MediaAttachmentStatus;
  interactive: boolean;
  sortable: boolean;
}

const meta = {
  title: '共享组件/媒体附件',
  parameters: { layout: 'padded' },
  args: {
    status: 'success',
    interactive: true,
    sortable: true,
  },
  argTypes: {
    status: {
      control: 'inline-radio',
      options: ['success', 'uploading', 'failed', 'needs-reselect'],
    },
    interactive: { control: 'boolean' },
    sortable: { control: 'boolean' },
  },
  render: (args: AttachmentStoryArgs) => (
    <div className="w-44">
      <MediaAttachmentCard
        item={sampleItem}
        index={0}
        status={args.status}
        interactive={args.interactive}
        sortable={args.sortable}
        onRemove={() => undefined}
        onRetry={() => undefined}
        onReselect={() => undefined}
      />
    </div>
  ),
} satisfies Meta<AttachmentStoryArgs>;

export default meta;
type Story = StoryObj<AttachmentStoryArgs>;

export const Success: Story = {};

export const Uploading: Story = {
  args: { status: 'uploading' },
};

export const Failed: Story = {
  args: { status: 'failed' },
};

export const NeedsReselect: Story = {
  args: { status: 'needs-reselect' },
};

export const ReadOnly: Story = {
  args: { interactive: false, sortable: false },
};
