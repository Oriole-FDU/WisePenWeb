import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { appPackages } from '../apps.mjs';
import { definition, unwrap } from './ast.mjs';

const workspace = fileURLToPath(new URL('../../', import.meta.url));
const reactPackage = /^react(?:-dom)?(?:\/|$)/;
const leafPackages = new Set([
  'avatar-picker',
  'base-components',
  'bff',
  'image-viewer',
  'profile-background-picker',
]);
const hostDrivenPackages = new Set(['avatar-picker', 'image-viewer', 'profile-background-picker']);

function inside(path, root) {
  return path === root || path?.startsWith(`${root}/`);
}

function workspacePath(path) {
  return relative(workspace, path).replaceAll('\\', '/');
}

function resolveImport(file, root, specifier) {
  if (specifier.startsWith('@/'))
    return workspacePath(resolve(workspace, root, `.${specifier.slice(1)}`));
  if (isAbsolute(specifier) || /^\.{1,2}(?:\/|$)/.test(specifier)) {
    return workspacePath(resolve(workspace, dirname(file), specifier));
  }
}

function boundaryError(file, specifier) {
  const [area, owner, , layer, feature, directory] = file.split('/');
  const root = `${area}/${owner}/src`;
  const resolved = resolveImport(file, root, specifier);
  const importsApp =
    inside(resolved, 'apps') || appPackages.some(({ name }) => inside(specifier, name));
  const importsAuth =
    inside(specifier, '@wisepen/auth') ||
    inside(resolved, 'packages/auth') ||
    /(?:^|\/)node_modules\/@wisepen\/auth(?:\/|$)/.test(resolved);
  const importsBff =
    inside(specifier, '@wisepen/bff') ||
    inside(resolved, 'packages/bff') ||
    /(?:^|\/)node_modules\/@wisepen\/bff(?:\/|$)/.test(resolved);
  const importsHostDrivenPackage =
    inside(specifier, '@wisepen/image-viewer') ||
    inside(specifier, '@wisepen/avatar-picker') ||
    inside(specifier, '@wisepen/profile-background-picker') ||
    inside(resolved, 'packages/image-viewer') ||
    inside(resolved, 'packages/avatar-picker') ||
    inside(resolved, 'packages/profile-background-picker') ||
    /(?:^|\/)node_modules\/@wisepen\/(?:avatar-picker|image-viewer|profile-background-picker)(?:\/|$)/.test(
      resolved
    );

  if (area === 'packages' && leafPackages.has(owner)) {
    if (owner === 'bff' && reactPackage.test(specifier)) {
      return 'BFF 包保持为纯 TypeScript，请将 React 组件和 Hook 留在应用层。';
    }
    if (specifier.startsWith('@/') || importsApp || importsAuth) {
      if (owner === 'bff') {
        return 'BFF 包不能依赖应用或认证代码，请由应用注入传输函数。';
      }
      if (hostDrivenPackages.has(owner)) {
        return '交互包不能依赖应用或认证代码，请由宿主传入素材、上传和保存能力。';
      }
      return '基础组件包不能依赖应用或认证代码，请通过组件属性传入业务数据。';
    }
    if (hostDrivenPackages.has(owner) && importsBff) {
      return '交互包不能依赖 BFF，请由宿主注入上传、保存和业务数据。';
    }
    if (owner === 'base-components' && (importsBff || importsHostDrivenPackage)) {
      return '基础组件包不能依赖交互包或 BFF，请保持基础能力在下层。';
    }
    return;
  }

  const pure =
    layer === 'apis' ||
    layer === 'utils' ||
    (layer === 'features' && directory === 'apis') ||
    file.endsWith('/api.ts') ||
    file.endsWith('-api.ts') ||
    file.endsWith('Api.ts');
  if (pure && reactPackage.test(specifier)) {
    return '工具和 API 层保持为纯 TypeScript，把 React 相关代码移到组件或 Hook。';
  }
  if (area === 'apps' && importsAuth && specifier !== '@wisepen/auth') {
    return '请通过 @wisepen/auth 的公开入口导入登录和会话功能。';
  }
  if (importsApp && !inside(resolved, root)) {
    return '不能直接依赖其他应用，请通过工作区包共享代码。';
  }
  if (inside(resolved, 'packages/base-components')) {
    return '请通过 @wisepen/base-components 的公开入口导入共用组件。';
  }
  if (inside(resolved, 'packages/bff')) {
    return '请通过 @wisepen/bff/notifications 的公开入口调用通知契约。';
  }
  if (!inside(resolved, root)) return;

  const [target, name, ...subpath] = resolved.slice(root.length + 1).split('/');
  const app = layer === 'app' || layer === 'main.tsx';
  if (!app && (target === 'app' || target === 'main' || target === 'main.tsx')) {
    return '业务和共用代码不能反向导入应用层，请由应用层组合。';
  }
  if (target !== 'features') return;
  if (!app && layer !== 'features') return '共用代码不能依赖 features，请将业务逻辑放回对应功能。';
  if (!name || name === 'index' || /\.[cm]?[jt]sx?$/.test(name))
    return '请从具体功能的公开入口导入。';
  if (layer === 'features' && feature === name) return;
  if (!subpath.length || (subpath.length === 1 && /^index(?:\.ts)?$/.test(subpath[0]))) return;
  return `请从 @/features/${name} 的公开入口导入，不要直接引用功能内部文件。`;
}

export const importBoundaries = {
  create(context) {
    const file = workspacePath(context.filename);

    function check(expression) {
      const node = unwrap(expression);
      let value;
      if (node?.type === 'Literal') value = node.value;
      if (node?.type === 'TemplateLiteral' && !node.expressions.length)
        value = node.quasis[0].value.cooked;
      if (typeof value !== 'string') return;
      const specifier = value.replaceAll('\\', '/').split(/[?#]/, 1)[0];
      const message = boundaryError(file, specifier);
      if (message) context.report({ node, message });
    }

    return {
      'ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration, ImportExpression, TSImportType'(
        node
      ) {
        check(node.source);
      },
      TSExternalModuleReference(node) {
        check(node.expression);
      },
      CallExpression(node) {
        const callee = unwrap(node.callee);
        if (
          callee.type === 'Identifier' &&
          callee.name === 'require' &&
          !definition(context.sourceCode, callee)
        ) {
          check(node.arguments[0]);
        }
      },
    };
  },
};
