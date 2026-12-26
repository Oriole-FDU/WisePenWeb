# 参与贡献

感谢你为 WisePenWeb 做贡献。[快速开始](README.md#快速开始)介绍了如何运行两个应用，[开发指南](docs/DEVELOPMENT.md)说明了代码组织和工程约定。

## 变更范围

每个 Pull Request（PR）围绕一个目标。贡献者为这次改动创建分支，提交前检查差异，排除无关的格式变化、临时文件和构建产物。分支策略、评审要求和发布流程以仓库配置及维护者说明为准。

## 提交前检查

提交 PR 或向 `main` 推送代码时，[CI](.github/workflows/ci.yml) 运行代码、格式和类型检查，执行论坛测试命令并构建两个应用。[Storybook 工作流](.github/workflows/storybook.yml) 单独检查静态构建。

贡献者按改动范围选择本地验证项目。命令和自动修复顺序见[检查与构建](docs/DEVELOPMENT.md#检查与构建)。

| 改动范围 | 提交前需要确认的内容 |
| --- | --- |
| 主站或论坛 | 受影响的页面和操作符合预期。`pnpm test` 只运行论坛测试，用例数为零时，PR 中要说明实际采用的验证方式。 |
| 登录、会话或跨应用共享代码 | 主站和论坛的调用方都能正常使用。涉及退出或换号时，旧请求的响应不会更新新账号的数据。 |
| 论坛界面 | 页面布局、颜色、文案和交互反馈符合[论坛界面设计规范](apps/forum/DESIGN.md#交付前检查)。 |
| 基础组件或 Storybook 示例 | 组件和示例符合[基础组件指南](packages/base-components/docs/components.md)，`pnpm storybook:build` 能生成静态站点。 |
| 文档 | 链接、文件名大小写和命令与仓库一致。 |

## 提交信息

仓库使用 [Conventional Commits](commitlint.config.mjs)。例如，主站接入通知中心时的提交信息是 `feat(notifications): 在主站接入通知中心`。

[提交钩子](.husky/commit-msg)会运行 commitlint。`pnpm lint:commit` 可复查最近一次提交。

## Pull Request 与评审

PR 描述回答四个问题。

- 这次改动解决了什么问题？
- 哪些应用、共享包或页面发生了变化？界面或交互有变化时，截图或录屏有助于评审。
- 哪些检查已通过？哪些检查失败或尚未执行，原因是什么？
- 哪些行为、兼容性问题或取舍需要评审者重点关注？

作者根据评审意见更新原 PR，说明后续调整和重新验证的结果。
