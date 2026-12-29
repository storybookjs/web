import type { RootContent } from 'mdast';
import { host } from '../../constants';

type ExpressionNode = Extract<
  RootContent,
  { type: 'mdxFlowExpression' | 'mdxTextExpression' }
>;
/** The JavaScript of an MDX expression, as MDX parses it */
export type Program = NonNullable<
  NonNullable<ExpressionNode['data']>['estree']
>;
type Expression = Extract<
  Program['body'][number],
  { type: 'ExpressionStatement' }
>['expression'];

/**
 * The values content may use by name, in a template string's placeholders
 * such as `${host}`. MDX compiles with them in scope; content that uses any
 * other name fails the content tests.
 */
export const contentScope = { host };

const inScope = (name: string): name is keyof typeof contentScope =>
  Object.prototype.hasOwnProperty.call(contentScope, name);

/**
 * The value an MDX expression stands for, when it runs no code: a literal, a
 * name in `contentScope`, a template string whose placeholders are such
 * values, or an object of plain keys with such values (a `style` object or a
 * `Callout` action). Undefined for any other expression, and for a comment.
 */
export function contentValue(program: Program | null | undefined): unknown {
  if (program?.body.length !== 1) return undefined;
  const [statement] = program.body;
  return statement.type === 'ExpressionStatement'
    ? valueOf(statement.expression)
    : undefined;
}

function valueOf(node: Expression): unknown {
  switch (node.type) {
    case 'Literal':
      return node.value;
    case 'Identifier':
      return inScope(node.name) ? contentScope[node.name] : undefined;
    case 'TemplateLiteral': {
      const values = node.expressions.map(valueOf);
      if (values.includes(undefined)) return undefined;
      return node.quasis
        .map(
          (quasi, i) =>
            (quasi.value.cooked ?? quasi.value.raw) +
            (i < values.length ? String(values[i]) : ''),
        )
        .join('');
    }
    case 'ObjectExpression': {
      const object: Record<string, unknown> = {};
      for (const property of node.properties) {
        if (
          property.type !== 'Property' ||
          property.kind !== 'init' ||
          property.computed ||
          property.method
        ) {
          return undefined;
        }
        const { key } = property;
        // A property's value is an expression outside a destructuring pattern
        const value = valueOf(property.value as Expression);
        if (value === undefined) return undefined;
        if (key.type === 'Identifier') object[key.name] = value;
        else if (key.type === 'Literal') object[String(key.value)] = value;
        else return undefined;
      }
      return object;
    }
    default:
      return undefined;
  }
}
