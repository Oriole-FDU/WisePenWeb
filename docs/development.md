# 开发指南

本文介绍 WisePenWeb 的本地开发方式、常用检查命令和目录职责。所有命令默认从仓库根目录运行。

## 环境与启动

- Node.js：`24.23.0`，版本记录在根目录 `.nvmrc`。
- pnpm：`12.25.1`，版本记录在根目录 `package.json` 的 `packageManager` 字段。

先运行 `pnpm install`。运行 `pnpm start` 后输入应用编号或名称。启动主站用 `pnpm start wisepen`，启动论坛用 `pnpm start forum`。两个应用可以同时启动。

打开论坛根路径 `/` 会转到 `/forum`。帖子和社区沿用 `/forum/…` 路径。开发时，主站的「进入论坛」链接指向同一主机的 3001 端口。生产构建主站时用 `WISEPEN_FORUM_URL` 指定论坛的 HTTP 或 HTTPS 地址，设置后首页会显示论坛入口。

## 开发 API 代理

从仓库根目录运行以下命令。Rspack 只代理对应本机地址上的 `/api/` 请求，页面刷新、静态文件和热更新仍由开发服务器处理。

| 环境 | 主站入口 | 论坛入口 | 代理目标 |
| --- | --- | --- | --- |
| 测试（默认） | <http://localhost:3000> | <http://localhost:3001> | `http://test.wisepen.oriole.cn/` |
| 正式 | <http://127.0.0.1:3000> | <http://127.0.0.1:3001> | `https://wisepen.oriole.cn/` |

启动任一应用时，在命令前加 `WISEPEN_API_ENV=production` 可切换到正式环境。

切回测试服时停止对应的开发服务器，再用 `WISEPEN_API_ENV=test` 启动。未知环境值会使启动失败。测试站点需要校园网或校园 VPN Docker 隧道。连不上时检查本机到隧道的连通性、DNS 和代理错误，目标保持为启动时选择的环境。

本机 `/api/user/getUserInfo` 暂按后端控制器路径转发为 `/user/getUserInfo`，实际入口和前缀需要测试网关验证。联调时先核对未登录查询的 HTTP 状态和 JSON 响应类型。HTML、网关 404、重定向和超时表示接口尚未连通。

开发代理去除 Cookie 的 Domain，使 Cookie 仅属于当前本机主机，保留 Path、HttpOnly 和过期属性。登录和退出使用同一规则，测试与正式 Cookie 由不同主机名隔离。生产部署时，每个应用各自提供 SPA 路由回退，并由同源网关处理 `/api/`。论坛的草稿和浏览历史保存在当前来源的浏览器存储中，切换域名或端口时不会自动迁移。

## 检查与构建

| 命令 | 用途 |
| --- | --- |
| `pnpm lint` | 用 Oxlint 和类型信息检查代码、模块边界及未使用的禁用注释。只读。 |
| `pnpm lint:fix` | 应用 Oxlint 的常规自动修复，包括移除未使用的导入和排序。不执行建议修复、危险修复或排版。 |
| `pnpm format` | 用 Prettier 排版手写的 JS 和 TS 文件。 |
| `pnpm format:check` | 只读检查相同范围的排版，CI 运行此命令。 |
| `pnpm typecheck` | 检查两个应用和共用包的 TypeScript 类型。 |
| `pnpm test` | 运行论坛的 Rstest 测试。 |
| `pnpm build` | 构建两个应用，分别输出到 `apps/wisepen/build/` 和 `apps/forum/build/`。 |
| `pnpm storybook` | 启动 Storybook，浏览基础与共享组件示例。 |
| `pnpm storybook:build` | 构建 Storybook 静态站点。 |
| `pnpm analyze` | 分析主站的构建。论坛用 `pnpm --filter forum analyze`。产物写入各应用的 `.rsdoctor/`。 |

`pnpm build` 已包含类型检查。需要单独查看类型问题时运行 `pnpm typecheck`。

根目录的 [Oxlint 配置](../oxlint.config.mts) 负责分配规则和文件范围。Oxlint 直接运行原生规则、ESLint 插件和 [WisePen 插件](../tools/eslint-plugin-wisepen/index.mjs)。React Compiler 违规、显式 `any`、未使用的导入和模块越界会阻断检查。Hook 依赖数组、Effect 用法、未使用的变量和 `prefer-tag-over-role` 只提示警告。应用与登录包的 TS、TSX 源码还会检查查询键依赖、QueryClient 实例是否稳定，以及 Hook 是否把整个查询结果放入依赖数组。

`simple-import-sort` 负责导入和导出排序，跳过 `.mts` 和 `.cts`。两个应用入口的 `@/styles/global.scss` 保持在业务导入之后。删除未用成员和排序可能修改同一行。若首次修复后仍提示未使用的导入，再运行 `pnpm lint:fix`，核对类型导入、注释和副作用顺序。

需要同时修复和排版时，先运行 `pnpm lint:fix`，再运行 `pnpm format`。Prettier 使用单引号、ES5 尾逗号和 100 列宽。两条排版命令覆盖 `.js`、`.jsx`、`.mjs`、`.cjs`、`.ts`、`.tsx`、`.mts`、`.cts`，跳过整个 `packages/base-components/`、依赖、缓存和构建产物。

评审时检查既没有初始值也没有类型标注的 `let`、大小写转换后的字面量比较，以及显式 `void` 函数中的返回表达式。TypeScript 会拒绝部分返回类型错误，但能接受 `return undefined`。对 JSX 还要核对有语义的 SVG 是否有可访问名称、装饰图形是否隐藏、交互角色是否支持键盘聚焦，以及自定义输入框是否应该自动聚焦。

## React 组件与 TypeScript 类型

两个应用和共用登录包从 `react` 导入一次命名空间。只使用类型时写 `import type * as React from 'react'`。调用 Hook、`React.memo` 或使用 `React.StrictMode` 时写 `import * as React from 'react'`。通过 `React.useState` 和 `React.FormEvent` 访问成员。JSX 使用自动转换，单独写 JSX 无需导入 React。其他包沿用各自的导入写法。

普通组件声明为具名 `const` 箭头函数。属性用同名的 `Props` 接口，需要子内容时显式声明 `children`。无属性的组件用 `React.FC`，同时省略参数。默认导出页面先声明组件，再单独导出。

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

基础组件包之外的手写 TypeScript 用 `interface` 定义普通对象。普通扩展用 `extends`，例如 `interface DialogTitleProps extends TitleProps { description: string }`。联合、元组、条件与映射类型、需要保留的交叉类型和推导类型继续使用 `type`。

`pnpm lint` 检查导入写法、组件声明与属性名称，以及普通对象的类型定义。组件检查依据同文件的 JSX 引用、React 组件类型，或组件函数直接返回的 JSX。`pnpm typecheck` 检查类型导入是否被用于运行时，例如 `import type * as React` 后调用 `React.useId()`。

应用、登录包和基础组件包的 `src/` 中，`.js`、`.jsx`、`.ts` 和 `.tsx` 文件里的函数名若以 `use` 加大写字母或数字开头，函数体必须调用 Hook。规则识别成员调用和具名导入的本地别名。

评审时核对下列需要调用方或类型上下文的写法。

- 跨文件确认组件身份。`const Pending = () => null` 如果在另一个路由文件中以 `<Pending />` 使用，就按普通组件标注 `React.FC`。当前文件没有 JSX 返回值或 JSX 引用时，lint 无法确认它是组件。
- 保留包装函数的返回类型。`const Search = createSearch()` 的组件属性由工厂确定。评审时看调用处，再决定是否能加标注。现有 `React.memo`、`React.lazy` 和 `React.forwardRef` 保留各自的包装行为。
- 用调用处验证泛型推导。`const List = <T,>({ items, render }: ListProps<T>) => …` 由输入推导 `T`。例如传入 `items={[1]}` 时，`render` 的参数应推导为 `number`。检查这种调用后再调整声明，避免用 `React.FC` 或类型断言固定类型。
- 改写前核对类型契约。`ReplaceRouteProps` 的两个分支要求不同的必填属性，保留联合类型。`CurrentUser` 通过 `z.infer` 与校验规则同步，保留推导。只有属性约束保持一致时，才把交叉类型改成接口扩展。

## 目录职责

仓库根目录管理 pnpm 工作区、锁文件和代码检查。`config/rspack.mjs` 提供两个应用共用的构建与开发代理配置。每个应用有自己的入口、路由和构建目录。

| 路径 | 职责 |
| --- | --- |
| `apps/wisepen/` | 主站、主站路由和基础组件 Storybook。 |
| `apps/forum/` | 论坛页面、路由和状态。 |
| `packages/auth/` | 登录与会话、请求封装、应用挂载和路由保护。 |
| `packages/base-components/` | 共用基础组件和主题。 |
| `packages/bff/` | 浏览器内运行的私有包，定义产品接口并适配现有后端。 |

`@/` 指向当前应用的 `src/`。应用层和跨功能引用使用具体功能的公开入口，同一功能内部可相互引用。组件分层、样式和 Storybook 约定见[基础组件指南](../packages/base-components/docs/components.md)。

`wisepen/import-boundaries` 在两个应用和三个包的 `src/` 中检查静态导入、重导出、类型依赖以及路径固定的 `import()` 和 `require()`。运行时拼出的路径由代码评审核对。

- 两个应用只从 `@wisepen/auth` 使用登录包。禁止用相对路径、`@/` 或包子路径访问包目录、源码和索引文件。
- 应用和登录包通过公开入口使用基础组件与 BFF。基础组件和 BFF 都不能反向依赖应用或登录包。
- BFF 保持为纯 TypeScript，不能引用 `react`、`react-dom` 及其子路径。应用负责注入请求函数。

## 主站通知中心

WisePen 的 `/notifications` 和 `/notifications/:messageId` 属于 `apps/wisepen`。论坛在自己的应用中维护通知页面和路由。

主站在 `apps/wisepen/src/features/notifications/notifications-query.ts` 用 `createNotificationsApi(requestJson)` 绑定 `@wisepen/bff/notifications`。`@wisepen/auth` 的 `requestJson` 处理同源 `/api`、取消和响应错误。`packages/bff/src/notifications/legacy.ts` 校验现有接口并转换结果。正式 BFF 路径和响应格式确定后，在同目录实现新的调用与校验，并更新 `index.ts` 中的绑定。保留 `NotificationsApi` 的输入、结果和失败语义。

通知查询键为 `['protected', sessionScope, 'notifications']`。`sessionScope` 是 `@wisepen/auth` 确认本次登录后分配的内存标识。普通身份复查沿用范围，暂时无法确认身份时暂停通知操作。旧范围失效时，认证包取消并移除该范围的查询。写入前检查是否可操作，处理回包前检查发起时的范围是否仍然有效。
