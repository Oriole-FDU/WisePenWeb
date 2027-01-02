import type { Meta, StoryObj } from '@storybook/react';
import type * as React from 'react';

import { MediaGallery } from '../media-gallery';
import type { MediaItem, MediaMode } from '../media-item';

interface SampleImageOptions {
  title: string;
  subtitle: string;
  from: string;
  to: string;
}

function createSampleImage({ title, subtitle, from, to }: SampleImageOptions): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${from}" />
          <stop offset="1" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#background)" />
      <circle cx="1280" cy="150" r="260" fill="rgba(255,255,255,0.12)" />
      <circle cx="260" cy="760" r="340" fill="rgba(0,0,0,0.10)" />
      <text x="120" y="390" fill="white" font-family="system-ui, sans-serif" font-size="96" font-weight="700">${title}</text>
      <text x="124" y="490" fill="rgba(255,255,255,0.82)" font-family="system-ui, sans-serif" font-size="42">${subtitle}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const sampleItems: MediaItem[] = [
  {
    id: 'sample-1',
    name: '编辑器工作台.png',
    type: 'image/png',
    size: 1_280_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '工作台',
      subtitle: '编辑与预览',
      from: '#1f2937',
      to: '#2563eb',
    }),
  },
  {
    id: 'sample-2',
    name: '山间晨雾.jpg',
    type: 'image/jpeg',
    size: 2_640_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '山间晨雾',
      subtitle: '自然摄影',
      from: '#0f766e',
      to: '#84cc16',
    }),
  },
  {
    id: 'sample-3',
    name: '活动海报.png',
    type: 'image/png',
    size: 860_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '创意市集',
      subtitle: '校园活动',
      from: '#7c3aed',
      to: '#ec4899',
    }),
  },
  {
    id: 'sample-4',
    name: '首页截图.png',
    type: 'image/png',
    size: 1_720_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '首页',
      subtitle: '信息流设计',
      from: '#b45309',
      to: '#f59e0b',
    }),
  },
  {
    id: 'sample-5',
    name: '产品草图.png',
    type: 'image/png',
    size: 940_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '产品草图',
      subtitle: '交互流程',
      from: '#334155',
      to: '#64748b',
    }),
  },
  {
    id: 'sample-6',
    name: '校园夜景.jpg',
    type: 'image/jpeg',
    size: 2_180_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '校园夜景',
      subtitle: '光影记录',
      from: '#172554',
      to: '#7c3aed',
    }),
  },
  {
    id: 'sample-7',
    name: '排版细节.png',
    type: 'image/png',
    size: 760_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '排版细节',
      subtitle: '字体与间距',
      from: '#3f3f46',
      to: '#a1a1aa',
    }),
  },
  {
    id: 'sample-8',
    name: '分享卡片.png',
    type: 'image/png',
    size: 1_020_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '分享卡片',
      subtitle: '社区传播',
      from: '#065f46',
      to: '#14b8a6',
    }),
  },
  {
    id: 'sample-9',
    name: '结束页.png',
    type: 'image/png',
    size: 620_000,
    kind: 'image',
    previewUrl: createSampleImage({
      title: '结束页',
      subtitle: '收束与留白',
      from: '#4c1d95',
      to: '#1d4ed8',
    }),
  },
];

interface GalleryPreviewProps {
  itemCount: number;
  maxItems: number;
  defaultMode: MediaMode;
}

const GalleryPreview: React.FC<GalleryPreviewProps> = ({ itemCount, maxItems, defaultMode }) => (
  <div className="w-[35rem] max-w-[calc(100vw-2rem)]">
    <MediaGallery
      key={`${itemCount}-${maxItems}-${defaultMode}`}
      initialItems={sampleItems.slice(0, itemCount)}
      maxItems={maxItems}
      defaultMode={defaultMode}
    />
  </div>
);

const meta = {
  title: '共享组件/媒体图集',
  parameters: { layout: 'padded' },
  args: {
    itemCount: 6,
    maxItems: 9,
    defaultMode: 'edit',
  },
  argTypes: {
    itemCount: {
      control: { type: 'range', min: 0, max: 9, step: 1 },
    },
    maxItems: {
      control: { type: 'number', min: 1, max: 12 },
    },
    defaultMode: {
      control: 'inline-radio',
      options: ['edit', 'preview'],
    },
  },
  render: (args) => <GalleryPreview {...args} />,
} satisfies Meta<GalleryPreviewProps>;

export default meta;
type Story = StoryObj<GalleryPreviewProps>;

export const Playground: Story = {};

export const Empty: Story = {
  args: { itemCount: 0 },
};

export const NineItems: Story = {
  args: { itemCount: 9 },
};

export const PreviewMode: Story = {
  args: { defaultMode: 'preview' },
};
