# WisePenWeb

WisePenWeb 是 WisePen 的第二代 Web 前端，使用 React、TypeScript 和 Rspack。主站提供首页和通知中心，论坛包含社区、帖子、通知、个人资料和设置。两个应用独立构建，共用登录与会话、基础组件和主题。

## 快速开始

开发环境使用 [Node.js 24.23.0](.nvmrc) 和 [pnpm 12.25.1](package.json)。以下命令在仓库根目录安装依赖并启动应用选择菜单。

```bash
pnpm install
pnpm start
```

菜单支持输入应用编号或名称。指定应用名可以跳过菜单。

| 应用 | 直接启动 | 本地地址 |
| --- | --- | --- |
| [主站](apps/wisepen/) | `pnpm start wisepen` | <http://localhost:3000> |
| [论坛](apps/forum/) | `pnpm start forum` | <http://localhost:3001> |

本地使用主站的「进入论坛」链接时，主站和论坛需要同时运行，两个终端各启动一个应用。

开发服务器默认代理到测试服，接口联调需要校园网或校园 VPN Docker 隧道。环境切换和常见连接问题见[开发 API 代理](docs/DEVELOPMENT.md#开发-api-代理)。

## 文档

| 文档 | 适用场景 |
| --- | --- |
| [开发指南](docs/DEVELOPMENT.md) | 查找代码目录、模块边界、React 写法、测试和构建命令 |
| [论坛界面设计规范](apps/forum/DESIGN.md) | 核对论坛页面的布局、用色、文案和交互反馈 |
| [基础组件指南](packages/base-components/docs/COMPONENTS.md) | 选择组件层级，维护 shadcn/ui 源码，用 `pnpm storybook` 预览基础组件 |
| [图片查看器包](packages/image-viewer/README.md) | 查看图片查看器的职责边界和[验收标准](packages/image-viewer/docs/ACCEPTANCE.md) |
| [头像选择器包](packages/avatar-picker/README.md) | 查看平台预设头像与自定义头像选择的[验收标准](packages/avatar-picker/docs/ACCEPTANCE.md) |
| [个人主页背景选择器包](packages/profile-background-picker/README.md) | 查看平台预设背景与自定义主页背景选择的[验收标准](packages/profile-background-picker/docs/ACCEPTANCE.md) |
| [贡献指南](CONTRIBUTING.md) | 准备提交、选择验证范围和发起 Pull Request |

## 许可证

许可条款见 [LICENSE](LICENSE)。
