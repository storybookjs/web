/* eslint-disable no-template-curly-in-string -- The tests write template strings as MDX holds them */
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { expect, test } from 'vitest';
import { host } from '../../constants';
import { contentScope, contentValue, type Program } from './content-values';

/** The program of the first expression in `mdx`, in text or an attribute */
function programOf(mdx: string): Program | undefined {
  const tree = unified().use(remarkParse).use(remarkMdx).parse(mdx);
  let program: Program | undefined;
  const walk = (node: unknown): void => {
    if (program !== undefined || !node || typeof node !== 'object') return;
    const { data } = node as { data?: { estree?: Program } };
    if (data?.estree) {
      program = data.estree;
      return;
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(walk);
      else if (typeof value === 'object') walk(value);
    }
  };
  walk(tree);
  return program;
}

const valueOf = (expression: string): unknown =>
  contentValue(programOf(`<A b={${expression}} />`));

test('host is the one name content may use', () => {
  expect(contentScope).toEqual({ host });
});

test('literals are their value', () => {
  expect(valueOf("'text'")).toBe('text');
  expect(valueOf('480')).toBe(480);
  expect(valueOf('false')).toBe(false);
  expect(valueOf('null')).toBeNull();
});

test('a name in the scope is its value, any other name is not a value', () => {
  expect(valueOf('host')).toBe(host);
  expect(valueOf('process')).toBeUndefined();
  expect(valueOf('undefined')).toBeUndefined();
  expect(valueOf('toString')).toBeUndefined();
});

test('a template string fills in its placeholders', () => {
  expect(valueOf('`Read ${host}/tutorials/a.md, now.`')).toBe(
    `Read ${host}/tutorials/a.md, now.`,
  );
  expect(valueOf('`${host}${host}`')).toBe(`${host}${host}`);
  expect(valueOf('`plain`')).toBe('plain');
  expect(valueOf('`line\\nbreak`')).toBe('line\nbreak');
});

test('a template string with any other placeholder is not a value', () => {
  expect(valueOf('`${process.env.SECRET}`')).toBeUndefined();
  expect(valueOf('`${other}`')).toBeUndefined();
  expect(valueOf('`${host.toUpperCase()}`')).toBeUndefined();
  expect(valueOf('String.raw`${host}`')).toBeUndefined();
});

test('an object of plain keys and values is its value', () => {
  expect(
    valueOf("{ label: 'Copy prompt', copy: `Read ${host}`, 'max-width': 4 }"),
  ).toEqual({ label: 'Copy prompt', copy: `Read ${host}`, 'max-width': 4 });
  expect(valueOf('{ host }')).toEqual({ host });
  expect(valueOf('{ style: { margin: 0 } }')).toEqual({
    style: { margin: 0 },
  });
});

test('an object that computes a key or a value is not a value', () => {
  expect(valueOf('{ ...a }')).toBeUndefined();
  expect(valueOf('{ [a]: 1 }')).toBeUndefined();
  expect(valueOf('{ a: b }')).toBeUndefined();
  expect(valueOf('{ a() {} }')).toBeUndefined();
  expect(valueOf('{ get a() { return 1 } }')).toBeUndefined();
});

test('other expressions, comments and nothing are not values', () => {
  expect(valueOf('1 + 1')).toBeUndefined();
  expect(valueOf('a()')).toBeUndefined();
  expect(valueOf('host.length')).toBeUndefined();
  expect(valueOf('[1]')).toBeUndefined();
  expect(contentValue(programOf('{/* note */}'))).toBeUndefined();
  expect(contentValue(undefined)).toBeUndefined();
});
