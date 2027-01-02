# 开发指南

主站和论坛共用 pnpm 工作区、Rspack 配置和三个本地包。下文的命令都在仓库根目录运行。

[环境与启动](#环境与启动) · [开发 API 代理](#开发-api-代理) · [目录与依赖](#目录与依赖) · [React 与 TypeScript](#react-与-typescript) · [主站通知中心](#主站通知中心) · [检查与构建](#检查与构建)

## 环境与启动

Node.js 版本由 [`.nvmrc`](../.nvmrc) 指定，pnpm 版本由 [`package.json`](../package.json) 的 `packageManager` 指定。使用版本管理工具时，开发者先切换到指定版本，再运行 `pnpm install`。

`pnpm start` 从 `apps/*/package.json` 读取包名和启动脚本。新应用声明唯一的 `name` 和非空的 `scripts.start` 后，就会自动出现在菜单中。菜单按包名排序，支持输入编号或包名，也可以直接运行 `pnpm start <包名>`。

当前版本号和本地地址见[快速开始](../README.md#快速开始)。

- 主站的「进入论坛」链接在开发时默认指向同一主机的 `3001` 端口。
- 论坛将根路径 `/` 重定向到 `/forum`。社区和帖子沿用 `/forum/…` 路径。
- 生产构建时，[主站配置](../apps/wisepen/rspack.config.mjs)从 `WISEPEN_FORUM_URL` 读取论坛的 HTTP 或 HTTPS 地址。未设置时，主站首页不显示论坛入口。

## 开发 API 代理

开发服务器启动时按 `WISEPEN_API_ENV` 选择后端。测试服是默认环境，需要校园网或校园 VPN Docker 隧道。**选择 `production` 后，本地页面的接口请求会发往正式服。**

| 环境 | 主站入口 | 论坛入口 | 代理目标 |
| --- | --- | --- | --- |
| `test`（默认） | <http://localhost:3000> | <http://localhost:3001> | `http://test.wisepen.oriole.cn/` |
| `production` | <http://127.0.0.1:3000> | <http://127.0.0.1:3001> | `https://wisepen.oriole.cn/` |

切换环境需要重启对应的开发服务器。`pnpm start wisepen` 和 `pnpm start forum` 都支持以下设置。

- `WISEPEN_API_ENV=production` 放在启动命令前，开发服务器会连接正式服。
- `WISEPEN_API_ENV=test` 放在启动命令前，开发服务器会连接测试服。取消该变量也会恢复默认值。

未知环境值会使启动失败。目标不可达时，代理不会自动切换后端。

### 路径与连接问题

[Rspack 开发代理](../configs/rspack.mjs)只转发主机名、端口与上表一致且路径以 `/api/` 开头的请求。页面刷新、静态文件和热更新仍由开发服务器处理。

代理把 `/api/` 前缀改为 `/`。本机 `/api/user/getUserInfo` 暂按后端控制器路径转发到 `/user/getUserInfo`，实际入口和前缀仍需测试网关验证。

联调时，开发者先核对未登录请求的 HTTP 状态和 JSON 响应类型。HTML、网关 404、重定向或超时都表示接口尚未连通。排查范围包括本机到隧道的连通性、DNS 和开发服务器的代理错误。

### Cookie 与浏览器存储

- 登录和退出时，代理都会移除 Cookie 的 `Domain`，保留 `Path`、`HttpOnly` 和过期属性。Cookie 只属于当前主机，不按端口隔离。测试服使用 `localhost`，正式服使用 `127.0.0.1`，以免两个环境共用 Cookie。
- 论坛的草稿和浏览历史保存在当前来源的浏览器存储中。域名或端口变化后，浏览器不会自动迁移这部分数据。

生产部署时，主站和论坛各自提供 SPA 路由回退，同源网关负责处理 `/api/`。

## 目录与依赖

仓库根目录管理 [pnpm 工作区](../pnpm-workspace.yaml)、锁文件和检查配置。两个应用各自维护入口、路由和构建目录。

| 目录 | 职责 |
| --- | --- |
| [`apps/wisepen/`](../apps/wisepen/) | 主站首页、路由和通知中心 |
| [`apps/forum/`](../apps/forum/) | 论坛路由、页面和状态，包括社区、帖子、通知、个人资料和设置 |
| [`packages/auth/`](../packages/auth/) | 应用挂载、登录与会话、同源请求、路由保护和登录后回跳 |
| [`packages/base-components/`](../packages/base-components/) | 共用基础组件、主题及 [Storybook 配置和示例](../packages/base-components/docs/COMPONENTS.md#storybook) |
| [`packages/bff/`](../packages/bff/) | 浏览器内运行的私有 TypeScript 包，定义产品接口并适配现有后端 |
| [`packages/media/`](../packages/media/) | 共用媒体图集、附件卡片、拖拽排序和媒体预览，供发帖编辑器组合使用 |
| [`packages/rich-text/`](../packages/rich-text/) | 共用的正文富文本编辑、内容转换和后续只读渲染能力 |
| [`configs/`](../configs/) | [应用清单](../configs/apps.mjs)、[共享 Rspack 配置](../configs/rspack.mjs)和 Oxlint 本地插件 |

手写 JavaScript 和 TypeScript 文件名使用 kebab-case，组件名保留 PascalCase。例如 [`ForumLayout`](../apps/forum/src/app/layouts/forum-layout.tsx) 定义在 `forum-layout.tsx` 中。`pnpm lint` 通过 `unicorn/filename-case` 检查文件名，保留 `.d.ts`、`.stories.tsx` 等后缀。

### 模块边界

`@/` 指向当前应用的 `src/`。主站与论坛不直接导入对方的代码，两个应用通过工作区包共享功能。

| 导入方 | 依赖规则 |
| --- | --- |
| `app/` 和 `main.tsx` | 通过具体功能的 `index.ts` 引用业务代码。主站[通知路由](../apps/wisepen/src/app/routes/notifications-route.tsx)从 `@/features/notifications` 导入页面。 |
| `features/<name>/` | 同一功能内可直接引用内部文件。跨功能引用经过对方的公开入口。功能不能反向导入 `app/` 或 `main.tsx`。 |
| `components/`、`hooks/`、`lib/` 等共用目录 | 共用代码不能依赖应用层或 `features/`。 |
| `src/apis/`、`src/utils/`、`features/<name>/apis/`、`api.ts` 和 `*-api.ts` | 应用和登录包中的这些模块保持纯 TypeScript，不能引用 `react`、`react-dom` 或其子路径。旧写法 `*Api.ts` 也受此限制。 |
| `packages/rich-text/` | 可以使用基础组件、富文本引擎和通用图标；不能依赖应用、登录包、BFF、路由或业务存储。应用只从 `@wisepen/rich-text` 公开入口导入。 |
| `packages/media/` | 可以使用基础组件、媒体拖拽库和通用图标；不能依赖应用、登录包、BFF、路由或业务存储。应用只从 `@wisepen/media` 公开入口导入。 |

两个应用只通过 `@wisepen/auth` 使用登录和会话功能。相对路径、`@/` 和包子路径都不能绕过公开入口访问登录包的目录、源码或索引文件。

在 `packages/*` 下新增共用包后，`pnpm lint` 自动检查它的源码，无需在 Oxlint 配置或导入规则中登记包名。[`wisepen/import-boundaries`](../configs/eslint-plugin-wisepen/import-boundaries.mjs) 检查 `apps/*/src/` 和 `packages/*/src/`，根据工作区各目录的 `package.json` 识别包名。跨包引用使用公开入口，不能直接引用其他包的源码。

应用和登录包可以使用基础组件和 BFF。新增的共用包可以使用基础组件，由调用方传入业务数据和请求能力，不能依赖应用、登录包或 BFF。基础组件包不能反向依赖其他工作区包。BFF 不能依赖应用、登录包、`react`、`react-dom` 或它们的子路径。类型导入遵守相同边界。

`pnpm lint` 检查静态导入、类型导入、重导出，以及路径固定的 `import()` 和 `require()`。运行时拼出的路径需要评审者核对。

### 样式与组件

两个应用各自在 `src/styles/global.scss` 加载共用主题。Rspack 先用 Sass 处理全局样式，再交给 Tailwind。组件局部样式可放在 `.module.scss` 中。

[论坛界面设计规范](../apps/forum/DESIGN.md#组件)说明了哪些区域可以写局部样式。[基础组件指南](../packages/base-components/docs/COMPONENTS.md)介绍了组件分层、shadcn/ui 源码和 Storybook 示例。

## React 与 TypeScript

### React 导入与组件声明

应用和共用包从 `react` 导入一次命名空间。基础组件包沿用自己的导入和组件写法，BFF 不使用 React。

| 使用场景 | 写法 |
| --- | --- |
| 只写 JSX | JSX 使用自动转换，无需导入 React |
| 只引用类型，如 `React.FormEvent` | `import type * as React from 'react'` |
| 调用 `React.useState`、`React.memo` 或使用 `React.StrictMode` | `import * as React from 'react'`，类型也通过同一个命名空间访问 |

普通组件使用具名 `const` 箭头函数。属性接口按组件名加 `Props` 命名，子内容通过 `children` 显式声明。无属性组件使用 `React.FC` 并省略参数。默认导出的页面先声明组件，再单独导出。

```tsx
import type * as React from 'react';

interface TitleProps {
  title: string;
  children: React.ReactNode;
}

const Title: React.FC<TitleProps> = ({ title, children }) => (
  <header>
    <h1>{title}</h1>
    {children}
  </header>
);

const Page: React.FC = () => <Title title="首页">欢迎回来</Title>;

export default Page;
```

`pnpm lint` 检查导入写法、组件声明与属性名称。组件识别依据是同文件的 JSX 引用、React 组件类型，或函数直接返回的 JSX。`pnpm typecheck` 能发现类型导入被用于运行时的错误，例如 `import type * as React` 后调用 `React.useId()`。

函数名以 `use` 加大写字母或数字开头时，函数体必须调用 Hook。[Hook 命名规则](../configs/eslint-plugin-wisepen/hooks.mjs)能识别成员调用和具名导入的本地别名。除 BFF 外，所有应用和包 `src/` 下的 `.js`、`.jsx`、`.ts` 和 `.tsx` 文件都接受 Hook 命名和 Effect 检查。

### 对象类型与例外

基础组件包之外的手写 TypeScript 使用 `interface` 定义普通对象，由 `pnpm lint` 检查。普通扩展使用 `extends`，例如 `interface DialogTitleProps extends TitleProps { description: string }`。

联合、元组、条件类型、映射类型、需要保留的交叉类型和推导类型继续使用 `type`。

以下四种写法需要评审者结合调用处和类型约束判断。

- **跨文件使用的组件。** `const Pending = () => null` 在另一个路由文件中以 `<Pending />` 使用时，仍按普通组件标注 `React.FC`。当前文件没有 JSX 返回值或 JSX 引用时，lint 无法确认它是组件。
- **工厂和包装函数。** `const Search = createSearch()` 的属性由工厂决定，能否加标注取决于调用处。`React.memo`、`React.lazy` 和 `React.forwardRef` 保留各自的返回类型和包装行为。
- **泛型推导。** `const List = <T,>({ items, render }: ListProps<T>) => …` 由输入推导 `T`。传入 `items={[1]}` 时，`render` 的参数应推导为 `number`。评审者需要确认 `React.FC` 或类型断言没有把泛型固定下来。
- **类型契约。** [`ReplaceRouteProps`](../packages/auth/src/routes/session-routes.tsx) 的两个分支要求不同的必填属性，因此保留联合类型。[`CurrentUser`](../packages/auth/src/apis/session-api.ts) 通过 `z.infer` 与校验规则同步，因此保留推导。只有属性约束保持一致时，交叉类型才能改成接口扩展。

## 主站通知中心

主站和论坛都有 `/notifications`，但各自维护通知页面和路由。主站的详情路径是 `/notifications/:messageId`。

### 请求与 BFF 契约

[主站通知查询](../apps/wisepen/src/features/notifications/notifications-query.ts)调用 `createNotificationsApi(requestJson)`，把 `@wisepen/auth` 提供的请求函数注入 `@wisepen/bff/notifications`。

- [`requestJson`](../packages/auth/src/apis/request.ts) 负责同源 `/api` 请求、取消和响应错误。
- [`legacy.ts`](../packages/bff/src/notifications/legacy.ts) 校验现有后端接口的响应，并转换为通知中心需要的数据。
- [`index.ts`](../packages/bff/src/notifications/index.ts) 定义 `NotificationsApi` 并绑定当前实现。正式 BFF 的路径和响应格式确定后，开发者在同一目录实现新的请求与校验，再切换 `index.ts` 中的绑定。`NotificationsApi` 的输入、结果和失败语义保持不变。

### 会话与缓存

通知查询键为 `['protected', sessionScope, 'notifications']`。`sessionScope` 是[登录包](../packages/auth/src/session/session-store.ts)确认本次登录后分配的内存标识。普通身份复查沿用原标识，身份暂时无法确认时，应用暂停通知操作。

发起写请求前，应用检查当前会话是否允许操作。处理响应前，应用再次检查请求发起时的会话是否依然有效。旧会话失效时，登录包取消并移除该范围内的查询，防止旧响应更新新账号的通知。

## 检查与构建

### 代码检查与测试

| 命令 | 检查范围 |
| --- | --- |
| `pnpm lint` | Oxlint 结合类型信息检查代码、模块边界及未使用的禁用注释，只读 |
| `pnpm format:check` | Prettier 只读检查手写 JS 和 TS 文件的格式，CI 也运行此命令 |
| `pnpm typecheck` | 两个应用和共用包的 TypeScript 类型 |
| `pnpm test` | 仅运行论坛的 [Rstest](../apps/forum/rstest.config.mjs)。当前没有测试用例，`passWithNoTests` 允许命令成功退出。零用例不代表产品流程通过验收，详见[测试策略](../CONTRIBUTING.md#测试策略) |

### 自动修复与排版

`pnpm lint:fix` 执行 Oxlint 的常规自动修复，包括移除未使用的导入和排序。它不执行建议修复、危险修复或排版。需要同时修复和排版时，开发者先运行 Oxlint，再运行 Prettier。

```bash
pnpm lint:fix
pnpm format
```

`simple-import-sort` 负责导入和导出排序，跳过 `.mts`、`.cts` 和指定的生成文件。两个应用入口的 `@/styles/global.scss` 保持在业务导入之后。

删除未用成员和排序可能修改同一行。若首次修复后仍有未使用的导入，开发者可以再运行一次 `pnpm lint:fix`。排版前需要核对类型导入、注释和副作用顺序，排版后再运行只读检查。

[Prettier 配置](../.prettierrc)使用单引号、ES5 尾逗号和 100 列宽。两条排版命令只覆盖 `.js`、`.jsx`、`.mjs`、`.cjs`、`.ts`、`.tsx`、`.mts`、`.cts`。[排除清单](../.prettierignore)包含整个 `packages/base-components/`、依赖、缓存和构建产物。

### Oxlint 与人工评审

[Oxlint 配置](../oxlint.config.mts)按文件范围启用原生规则、ESLint 插件和 [WisePen 插件](../configs/eslint-plugin-wisepen/index.mjs)。

基础组件的生成文件和手写示例适用不同规则，范围见[基础组件指南](../packages/base-components/docs/COMPONENTS.md#shadcnui-源码管理)。

| 检查结果 | 主要规则 |
| --- | --- |
| 错误，会阻断检查 | 文件名不符合 kebab-case、React Compiler 违规、显式 `any`、未使用的导入、模块越界 |
| 错误，适用于应用和登录包的 TS、TSX 源码 | TanStack Query 检查查询键依赖、`QueryClient` 实例是否稳定，以及 Hook 是否把整个查询结果放进依赖数组 |
| 警告 | Hook 依赖数组、`eslint-plugin-react-you-might-not-need-an-effect` 提示的 Effect 用法、未使用的变量和 `prefer-tag-over-role` |

评审者还需要核对以下两类问题。

- TypeScript 代码中没有初始值也没有类型标注的 `let`、大小写转换后的字面量比较、显式 `void` 函数中的返回表达式。TypeScript 会拒绝部分返回类型错误，但能接受 `return undefined`。
- JSX 中有语义的 SVG 是否有可访问名称，装饰图形是否隐藏，交互角色是否支持键盘聚焦，以及自定义输入框是否应该自动聚焦。

### 应用构建、Storybook 与分析

| 命令 | 用途与产物 |
| --- | --- |
| `pnpm build` | 运行 `apps/*` 下各应用的 `build` 脚本。主站和论坛分别先检查自身类型，再构建到 `apps/wisepen/build/` 和 `apps/forum/build/` |
| `pnpm --filter wisepen build`、`pnpm --filter forum build` | 单独构建主站或论坛 |
| `pnpm storybook` | 启动基础组件包的 Storybook，默认端口为 `6006` |
| `pnpm storybook:build` | 生成静态站点 `packages/base-components/storybook-static/` |
| `pnpm analyze`、`pnpm --filter forum analyze` | 分别生成主站和论坛的 Rsdoctor 报告，报告和分析产物写入各应用的 `.rsdoctor/` |

提交前的验证范围、提交信息和 PR 说明见[贡献指南](../CONTRIBUTING.md)。
