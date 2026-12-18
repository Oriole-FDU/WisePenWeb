import { ast, defineRule, nodeKinds, registerDiagnostic } from '@biomejs/runtime/plugin';
import { identifierName, literalName } from './literals.js';
import { CLASS_BOUNDARIES, FUNCTION_BOUNDARIES } from './react-effects/syntax.js';

const candidates = nodeKinds(
  'JS_IMPORT',
  'JS_VARIABLE_DECLARATOR',
  'JS_ASSIGNMENT_EXPRESSION',
  'JS_FORMAL_PARAMETER',
  'JS_FUNCTION_DECLARATION',
  'JS_FUNCTION_EXPORT_DEFAULT_DECLARATION',
  'JS_EXPORT_DEFAULT_EXPRESSION_CLAUSE',
);
const tags = new Set(['JSX_OPENING_ELEMENT', 'JSX_SELF_CLOSING_ELEMENT']);
const componentTypes = new Set(['FC', 'FunctionComponent', 'ComponentType']);
const expressionWrappers = new Set([
  'JS_PARENTHESIZED_EXPRESSION',
  'TS_AS_EXPRESSION',
  'TS_TYPE_ASSERTION_EXPRESSION',
  'TS_SATISFIES_EXPRESSION',
  'TS_NON_NULL_ASSERTION_EXPRESSION',
]);

function unwrap(node) {
  while (expressionWrappers.has(node?.kind)) node = node.expression;
  return node;
}

function reactImport(node) {
  return literalName(node?.importClause?.source) === 'react';
}

function isReactNamespace(reference, model) {
  if (reference?.kind !== 'JS_REFERENCE_IDENTIFIER') return false;
  const binding = model.binding(reference)?.syntax();
  return binding?.parent?.kind === 'JS_NAMESPACE_IMPORT_SPECIFIER' &&
    reactImport(binding.ancestors().find((node) => node.kind === 'JS_IMPORT'));
}

function componentTypeName(type, model) {
  if (type?.kind !== 'TS_REFERENCE_TYPE' || type.name?.kind !== 'TS_QUALIFIED_NAME') return;
  const name = identifierName(type.name.right);
  if (componentTypes.has(name) && isReactNamespace(type.name.left, model)) return name;
}

function namedProps(type, name) {
  return type?.kind === 'TS_REFERENCE_TYPE' && identifierName(type.name) === `${name}Props`;
}

function jsxValue(node) {
  const value = unwrap(node);
  switch (value?.kind) {
    case 'JSX_TAG_EXPRESSION':
      return true;
    case 'JS_CONDITIONAL_EXPRESSION':
      return jsxValue(value.consequent) || jsxValue(value.alternate);
    case 'JS_LOGICAL_EXPRESSION':
      return jsxValue(value.left) || jsxValue(value.right);
    case 'JS_ARRAY_EXPRESSION':
      return value.elements.some(jsxValue);
    default:
      return false;
  }
}

function returnsJsx(body) {
  if (body?.kind !== 'JS_FUNCTION_BODY') return jsxValue(body);
  const pending = body.children();
  while (pending.length) {
    const node = pending.pop();
    if (FUNCTION_BOUNDARIES.has(node.kind) || CLASS_BOUNDARIES.has(node.kind)) continue;
    if (node.kind === 'JS_RETURN_STATEMENT') {
      if (jsxValue(node.argument)) return true;
    } else {
      pending.push(...node.children());
    }
  }
  return false;
}

function reportComponent(node, message) {
  registerDiagnostic(node, 'error', `[react-component] ${message}`);
}

function checkComponent(node, model) {
  const variable = node.kind === 'JS_VARIABLE_DECLARATOR';
  const fn = variable ? unwrap(node.initializer?.expression)
    : node.kind === 'JS_EXPORT_DEFAULT_EXPRESSION_CLAUSE' ? unwrap(node.expression) : node;
  if (!FUNCTION_BOUNDARIES.has(fn?.kind)) return;
  const id = node.id;
  if (id && id.kind !== 'JS_IDENTIFIER_BINDING') return;
  const name = identifierName(id);
  const annotation = node.variableAnnotation?.ty;
  const componentType = componentTypeName(annotation, model);
  const usedAsTag = id && model.asBinding(id)?.allReferences().some((ref) =>
    ref.syntax().kind === 'JSX_REFERENCE_IDENTIFIER' && tags.has(ref.syntax().parent?.kind),
  );
  if (!componentType && !usedAsTag && !((!id || /^\p{Lu}/u.test(name)) && returnsJsx(fn.body))) return;

  const declaration = variable ? node.ancestors().find((parent) => parent.kind === 'JS_VARIABLE_DECLARATION') : undefined;
  if (!name || declaration?.token('kindToken')?.kind !== 'CONST_KW' || fn.kind !== 'JS_ARROW_FUNCTION_EXPRESSION') {
    reportComponent(id ?? fn, '使用具名 const 箭头函数声明组件。默认导出单独写 export default。');
    return;
  }

  const parameter = fn.parameters?.kind === 'JS_PARAMETERS' ? fn.parameters.items[0] : fn.parameters;
  if (fn.typeParameters?.items.length) {
    if (componentType) reportComponent(annotation, '泛型组件通过箭头函数声明类型参数，保留调用处推导。');
    if (parameter && !namedProps(parameter.typeAnnotation?.ty, name)) {
      reportComponent(parameter, `泛型组件的参数使用具名 ${name}Props 类型。`);
    }
    return;
  }

  if (componentType !== 'FC') {
    reportComponent(annotation ?? id, `使用 React.FC<${name}Props> 标注组件，无属性时使用 React.FC。`);
  } else if (annotation.typeArguments) {
    const props = annotation.typeArguments.tsTypeArgumentList;
    if (props.length !== 1 || !namedProps(props[0], name)) {
      reportComponent(annotation.typeArguments, `使用具名 ${name}Props 类型，无属性时使用 React.FC。`);
    }
  } else if (parameter) {
    reportComponent(parameter, `有属性的组件使用 React.FC<${name}Props>，无属性的组件省略参数。`);
  }
}

export const webReactConventions = defineRule({
  query: ast('JS_MODULE', 'JS_SCRIPT', { semantic: true }),
  run(root, { model }) {
    let importedReact = false;
    for (const node of root.descendants(candidates)) {
      if (node.kind === 'JS_IMPORT') {
        if (!reactImport(node)) continue;
        if (importedReact) registerDiagnostic(node, 'error', '[react-namespace] 同一文件只导入一次 React。');
        importedReact = true;
        const name = node.importClause.namespaceSpecifier?.localName;
        if (name && identifierName(name) !== 'React') {
          registerDiagnostic(name, 'error', '[react-namespace] 将 React 命名空间命名为 React。');
        }
        continue;
      }

      const pattern = node.id ?? node.binding ?? node.left;
      if (pattern?.kind === 'JS_OBJECT_BINDING_PATTERN' || pattern?.kind === 'JS_OBJECT_ASSIGNMENT_PATTERN') {
        const value = unwrap(node.initializer?.expression ?? node.right);
        if (value?.kind === 'JS_IDENTIFIER_EXPRESSION' && isReactNamespace(value.name, model)) {
          registerDiagnostic(pattern, 'error', '[react-namespace] 使用 React.* 访问成员，保留 React 命名空间。');
        }
      }

      if (node.kind !== 'JS_ASSIGNMENT_EXPRESSION' && node.kind !== 'JS_FORMAL_PARAMETER') checkComponent(node, model);
    }
  },
});
