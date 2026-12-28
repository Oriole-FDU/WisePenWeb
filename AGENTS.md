# WisePenWeb Agent 规约

主站在 `apps/wisepen/`，论坛在 `apps/forum/`。Agent 修改前用 `git status --short` 核对并保留已有改动。

## 按任务查阅

- 应用与共享包的边界见[目录与依赖](docs/DEVELOPMENT.md#目录与依赖)，组件和类型写法见 [React 与 TypeScript](docs/DEVELOPMENT.md#react-与-typescript)。
- [论坛界面设计规范](apps/forum/DESIGN.md)只适用于论坛。共享组件和 Storybook 见[基础组件指南](packages/base-components/docs/COMPONENTS.md)。
- 环境与启动见[快速开始](README.md#快速开始)，联调见[开发 API 代理](docs/DEVELOPMENT.md#开发-api-代理)。

## 操作与交付

- Agent 优先复用现有组件和工具，不擅自引入另一套同类方案。
- 联调默认使用测试服。启动开发服务、操作浏览器、连接正式服、提交、推送或创建 PR 需要用户明确授权。
- 遵循[测试策略](CONTRIBUTING.md#测试策略)，不新增单元测试。
- Agent 按[贡献指南](CONTRIBUTING.md#提交前检查)选择[检查与构建命令](docs/DEVELOPMENT.md#检查与构建)，交付时说明验证结果、未验证项和剩余风险。
