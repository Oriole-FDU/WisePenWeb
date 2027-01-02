# @wisepen/rich-text

WisePen 共用的正文富文本能力。当前包承接论坛发帖页原有的 Tiptap 编辑器，后续验收目标见 [验收标准](docs/ACCEPTANCE.md)。

## 包边界

本包负责正文编辑本身：内容结构、格式工具、链接、正文图片、内容格式转换和后续的只读渲染。论坛发帖页负责标题、社区、通用文件附件、草稿、预览、校验、发布和接口请求。

本包可以依赖 `@wisepen/base-components`、Tiptap 和通用图标。它不能依赖应用、`@wisepen/auth`、`@wisepen/bff`、路由、浏览器草稿存储或具体网络接口。调用方通过公开入口使用组件，不直接引用包内文件。

## 当前能力

- 提供 `RichTextEditor`，使用 Tiptap 编辑并以 Markdown 输出正文。
- 支持段落、二三级标题、加粗、斜体、删除线、列表、引用、代码块、链接、图片地址和撤销重做。
- 提供通用的无障碍属性和只读模式，不写死论坛页面标识或文案。

当前代码只是迁移后的基线。只读渲染器、正文图片上传、粘贴清洗、安全链接校验、键盘与移动端验收尚未完成，不能把本包视为已经通过验收。

## 使用

```tsx
import { RichTextEditor } from '@wisepen/rich-text';

<RichTextEditor
  id="post-body"
  ariaLabel="帖子正文"
  initialMarkdown={markdown}
  onChange={setMarkdown}
/>
```

`initialMarkdown` 只在编辑器挂载时读取，运行期间正文通过 `onChange` 向外输出。宿主保存文本后，在重新挂载编辑器时把它传回。

## 验证

```bash
pnpm --filter @wisepen/rich-text typecheck
pnpm typecheck
pnpm lint
pnpm build
```

具体交互、内容一致性、安全、移动端和宿主接入要求见 [验收标准](docs/ACCEPTANCE.md)。
