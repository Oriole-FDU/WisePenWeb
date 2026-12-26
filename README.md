# WisePenWeb

WisePen 前端 V2 包含主站 `wisepen` 和论坛 `forum`。两者使用 React、TypeScript 和 Rspack。

## 本地开发

Node.js 和 pnpm 版本分别见根目录的 `.nvmrc` 和 `package.json`。以下命令在仓库根目录运行。

```bash
pnpm install
```

运行 `pnpm start` 后按提示选择应用。也可以指定应用名直接启动。

| 应用 | 启动命令 | 本机地址 |
| --- | --- | --- |
| 主站 | `pnpm start wisepen` | <http://localhost:3000> |
| 论坛 | `pnpm start forum` | <http://localhost:3001> |

## 验证与构建

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm storybook:build
```

`pnpm build` 先检查类型，再生成 `apps/wisepen/build/` 和 `apps/forum/build/`。也可用 `pnpm --filter wisepen build` 或 `pnpm --filter forum build` 单独构建。Storybook 输出到 `apps/wisepen/storybook-static/`。

运行 `pnpm analyze` 查看主站的 Rsdoctor 报告，运行 `pnpm --filter forum analyze` 查看论坛的报告。各应用将报告和分析产物写入自己的 `.rsdoctor/`。

## 目录结构

| 路径 | 职责 |
| --- | --- |
| `apps/wisepen/` | WisePen 主站、主站路由和基础组件 Storybook。 |
| `apps/forum/` | 论坛与其社区、帖子、通知、个人资料和设置页面。 |
| `packages/auth/` | 登录、会话、同源 API 请求和登录后回跳。 |
| `packages/base-components/` | 基础组件与主题。 |
| `packages/bff/` | 浏览器端的接口契约和后端数据适配。 |

组件与 Storybook 约定见 [基础组件指南](packages/base-components/docs/components.md)，开发环境和检查命令见 [开发指南](docs/development.md)。

`@/` 指向当前应用的 `src/`。应用通过工作区包共享登录和基础组件。

`pnpm lint` 用 Oxlint 检查代码和模块边界。边界规则根据包名、当前应用的 `@/` 和相对路径判断模块归属，检查普通导入、类型导入、重导出，以及路径固定的 `import()` 和 `require()`。

- 同一功能内可以直接引用内部文件。`app/`、`main.tsx` 和其他功能通过该功能的 `index.ts` 导入，例如 `@/features/chat`。
- `features/` 不能导入应用层（`app/` 和 `main.tsx`）。共用目录（如 `components/`、`hooks/` 和 `lib/`）不能导入应用层或 `features/`。
- 应用 `src/` 下的 `apis/` 和 `utils/`、功能内的 `apis/`、以 `Api.ts` 结尾的文件均不能导入 `react`、`react-dom` 及其子路径。
- 主站和论坛只从 `@wisepen/auth` 导入登录功能。BFF 不能依赖应用、登录包、React 或 React DOM，类型导入也受此限制。

每个应用在自己的 `src/styles/global.scss` 中加载共用主题，由 Rspack 先交给 Sass，再交给 Tailwind。组件局部样式可放在 `.module.scss` 文件。
