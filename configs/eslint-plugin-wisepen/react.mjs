import { definition, unwrap } from './ast.mjs';

function reactBinding(sourceCode, identifier) {
  const specifier = definition(sourceCode, identifier);
  return (
    specifier?.type === 'ImportNamespaceSpecifier' && specifier.parent.source.value === 'react'
  );
}

function typeOnly({ identifier, isValueReference }) {
  if (!isValueReference) return true;
  let node = identifier;
  while (node.parent.type === 'TSQualifiedName') node = node.parent;
  return node.parent.type === 'TSTypeQuery';
}

export const reactNamespace = {
  create(context) {
    const { sourceCode } = context;
    const importKinds = new Set();

    function checkDestructuring(pattern, value) {
      if (pattern.type === 'ObjectPattern' && reactBinding(sourceCode, unwrap(value))) {
        context.report({ node: pattern, message: '使用 React.* 访问成员，保留 React 命名空间。' });
      }
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value !== 'react') return;
        // 同类重复导入由 no-duplicate-imports 检查。React 也不能分两次导入类型和值。
        if (importKinds.size && !importKinds.has(node.importKind)) {
          context.report({ node, message: '同一文件只导入一次 React。' });
        }
        importKinds.add(node.importKind);
        const [specifier] = node.specifiers;
        if (node.specifiers.length !== 1 || specifier.type !== 'ImportNamespaceSpecifier') {
          context.report({
            node,
            message:
              "从 'react' 只导入命名空间，使用 import * as React 或 import type * as React。",
          });
        } else if (specifier.local.name !== 'React') {
          context.report({ node: specifier.local, message: '将 React 命名空间命名为 React。' });
        } else if (node.importKind !== 'type') {
          const [binding] = sourceCode.getDeclaredVariables(node);
          // 自动 JSX 转换不消费 React 值。忽略 Oxlint 在导入声明上标记的隐式 JSX 引用。
          const uses = binding.references.filter((ref) => ref.identifier !== specifier.local);
          if (uses.length && uses.every(typeOnly)) {
            context.report({
              node,
              message: "只用到 React 类型时使用 import type * as React from 'react'。",
            });
          }
        }
      },
      VariableDeclarator(node) {
        checkDestructuring(node.id, node.init);
      },
      AssignmentExpression(node) {
        checkDestructuring(node.left, node.right);
      },
      AssignmentPattern(node) {
        checkDestructuring(node.left, node.right);
      },
    };
  },
};

function jsxValue(expression) {
  const node = unwrap(expression);
  switch (node?.type) {
    case 'JSXElement':
    case 'JSXFragment':
      return true;
    case 'ConditionalExpression':
      return jsxValue(node.consequent) || jsxValue(node.alternate);
    case 'LogicalExpression':
      return jsxValue(node.left) || jsxValue(node.right);
    case 'ArrayExpression':
      return node.elements.some(jsxValue);
    default:
      return false;
  }
}

function componentType(sourceCode, annotation) {
  const name = annotation?.typeName;
  if (
    name?.type === 'TSQualifiedName' &&
    reactBinding(sourceCode, name.left) &&
    ['FC', 'FunctionComponent', 'ComponentType'].includes(name.right.name)
  ) {
    return name.right.name;
  }
}

function namedProps(type, name) {
  return type?.type === 'TSTypeReference' && type.typeName.name === `${name}Props`;
}

export const reactComponent = {
  create(context) {
    const { sourceCode } = context;
    const returnsJsx = new WeakSet();

    function usedAsTag(node) {
      const binding = sourceCode
        .getDeclaredVariables(node)
        .find((v) => v.identifiers.includes(node.id));
      return binding?.references.some(
        ({ identifier }) =>
          identifier.parent.type === 'JSXOpeningElement' && identifier.parent.name === identifier
      );
    }

    function check(node, fn) {
      if (
        !['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration'].includes(fn?.type)
      ) {
        return;
      }
      const id = node.id;
      if (id && id.type !== 'Identifier') return;
      const name = id?.name;
      const annotation = id?.typeAnnotation?.typeAnnotation;
      const component = componentType(sourceCode, annotation);
      const rendersJsx =
        (!id || /^\p{Lu}/u.test(name)) && (returnsJsx.has(fn) || jsxValue(fn.body));
      if (!component && !rendersJsx && !(id && usedAsTag(node))) return;

      if (
        node.type !== 'VariableDeclarator' ||
        node.parent.kind !== 'const' ||
        fn.type !== 'ArrowFunctionExpression'
      ) {
        context.report({
          node: id ?? fn,
          message: '使用具名 const 箭头函数声明组件。默认导出单独写 export default。',
        });
        return;
      }

      const [parameter] = fn.params;
      if (fn.typeParameters) {
        if (component)
          context.report({
            node: annotation,
            message: '泛型组件通过箭头函数声明类型参数，保留调用处推导。',
          });
        if (parameter && !namedProps(parameter.typeAnnotation?.typeAnnotation, name)) {
          context.report({
            node: parameter,
            message: `泛型组件的参数使用具名 ${name}Props 类型。`,
          });
        }
      } else if (component !== 'FC') {
        context.report({
          node: annotation ?? id,
          message: `使用 React.FC<${name}Props> 标注组件，无属性时使用 React.FC。`,
        });
      } else if (annotation.typeArguments) {
        const props = annotation.typeArguments.params;
        if (props.length !== 1 || !namedProps(props[0], name)) {
          context.report({
            node: annotation.typeArguments,
            message: `使用具名 ${name}Props 类型，无属性时使用 React.FC。`,
          });
        }
      } else if (parameter) {
        context.report({
          node: parameter,
          message: `有属性的组件使用 React.FC<${name}Props>，无属性的组件省略参数。`,
        });
      }
    }

    return {
      ReturnStatement(node) {
        if (jsxValue(node.argument)) returnsJsx.add(sourceCode.getScope(node).variableScope.block);
      },
      'VariableDeclarator:exit'(node) {
        check(node, unwrap(node.init));
      },
      'FunctionDeclaration:exit'(node) {
        check(node, node);
      },
      'ExportDefaultDeclaration:exit'(node) {
        if (node.declaration.type !== 'FunctionDeclaration') check(node, unwrap(node.declaration));
      },
    };
  },
};
