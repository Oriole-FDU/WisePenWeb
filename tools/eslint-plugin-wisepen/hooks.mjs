import { definition, unwrap } from './ast.mjs';

const hookName = /^use[A-Z0-9][\w$]*$/;

function callsHook(sourceCode, callee) {
  const member = callee.type === 'MemberExpression' && !callee.computed;
  const name = member ? callee.property.name : callee.name;
  if (name === 'use' || hookName.test(name)) return true;
  const specifier = definition(sourceCode, callee);
  if (specifier?.type !== 'ImportSpecifier') return false;
  const imported = specifier.imported.name ?? specifier.imported.value;
  return imported === 'use' || hookName.test(imported);
}

export const noUnnecessaryUsePrefix = {
  create(context) {
    const { sourceCode } = context;
    const usesHook = new WeakSet();
    function check(fn) {
      const id =
        fn.type === 'FunctionDeclaration'
          ? fn.id
          : fn.parent.type === 'VariableDeclarator'
            ? fn.parent.id
            : null;
      if (hookName.test(id?.name) && !usesHook.has(fn)) {
        context.report({ node: id, message: '函数没有调用 Hook，请去掉 use 前缀。' });
      }
    }
    return {
      CallExpression(node) {
        if (callsHook(sourceCode, unwrap(node.callee))) {
          usesHook.add(sourceCode.getScope(node).variableScope.block);
        }
      },
      'FunctionDeclaration:exit': check,
      'FunctionExpression:exit': check,
      'ArrowFunctionExpression:exit': check,
    };
  },
};
