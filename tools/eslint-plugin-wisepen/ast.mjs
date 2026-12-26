const wrappers = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
  'TSNonNullExpression',
  'ChainExpression',
]);

export function unwrap(node) {
  while (wrappers.has(node?.type)) node = node.expression;
  return node;
}

// 使用解析后的引用，区分值绑定、同名类型和局部遮蔽。
export function definition(sourceCode, identifier) {
  if (identifier?.type !== 'Identifier') return;
  const scope = sourceCode.getScope(identifier);
  const reference = scope.references.find((ref) => ref.identifier === identifier);
  return reference?.resolved?.defs[0]?.node;
}
