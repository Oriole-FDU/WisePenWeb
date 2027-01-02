import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss';
import type { StorybookConfig } from 'storybook-react-rsbuild';

const config: StorybookConfig = {
  stories: [
    '../src/stories/**/*.stories.@(ts|tsx)',
    '../../media/src/stories/**/*.stories.@(ts|tsx)',
    '../../rich-text/src/stories/**/*.stories.@(ts|tsx)',
  ],
  framework: 'storybook-react-rsbuild',
  rsbuildFinal: (rsbuildConfig) => {
    rsbuildConfig.plugins ??= [];
    rsbuildConfig.plugins.push(
      pluginReact(),
      // 保留导入语句中的空格，供 Tailwind 解析。
      pluginSass({ sassLoaderOptions: { sassOptions: { style: 'expanded' } } }),
      pluginTailwindcss()
    );
    rsbuildConfig.output ??= {};
    rsbuildConfig.output.assetPrefix = './';

    return rsbuildConfig;
  },
};

export default config;
