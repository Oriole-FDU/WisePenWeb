import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { appPackages, workspacePackages } from '../apps.mjs';
import { definition, unwrap } from './ast.mjs';

const workspace = fileURLToPath(new URL('../../', import.meta.url));
const reactPackage = /^react(?:-dom)?(?:\/|$)/;
const sharedPackages = workspacePackages('packages').map(({ name, directory }) => ({
  name,
  root: workspacePath(directory),
}));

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
  const source = resolved?.split(/(?:^|\/)node_modules\//).at(-1) ?? specifier;
  const importsApp = inside(source, 'apps') || appPackages.some(({ name }) => inside(source, name));
  const dependency = sharedPackages.find(
    (pkg) => inside(source, pkg.name) || inside(source, pkg.root)
  );
  const importsAuth = dependency?.root === 'packages/auth';
  const otherPackage = dependency && dependency.root !== `${area}/${owner}`;
  const shared = area === 'packages' && owner !== 'auth';

  if (shared) {
    if (owner === 'bff' && reactPackage.test(specifier)) {
      return 'BFF 包保持为纯 TypeScript，请将 React 组件和 Hook 留在应用层。';
    }
    if (specifier.startsWith('@/') || importsApp || importsAuth) {
      return owner === 'bff'
        ? 'BFF 包不能依赖应用或认证代码，请由应用注入传输函数。'
        : '共用包不能依赖应用或认证代码，请由调用方传入业务数据。';
    }
    if (owner === 'bff') return;
    if (owner === 'base-components' && otherPackage) {
      return '基础组件包不能依赖其他工作区包。';
    }
    if (dependency?.root === 'packages/bff') {
      return '共用包不能依赖 BFF，请由调用方传入业务能力。';
    }
  }
  if (area === 'apps' && importsAuth && specifier !== '@wisepen/auth') {
    return '请通过 @wisepen/auth 的公开入口导入登录和会话功能。';
  }
  if (otherPackage && (resolved || inside(source, `${dependency.name}/src`))) {
    return `请通过 ${dependency.name} 的公开入口导入，不要直接引用包内文件。`;
  }
  if (shared) return;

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
  if (importsApp && !inside(resolved, root)) {
    return '不能直接依赖其他应用，请通过工作区包共享代码。';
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
