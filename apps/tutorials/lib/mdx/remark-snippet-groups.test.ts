import type { Code, Paragraph, Root, RootContent } from 'mdast';
import { expect, test } from 'vitest';
import {
  type MdxJsxFlowElement,
  remarkSnippetGroups,
  type SnippetBlock,
} from './remark-snippet-groups';

const code = (
  meta: string | null,
  value = 'echo hi',
  lang: string | null = 'sh',
): Code => ({ type: 'code', lang, meta, value });

const paragraph = (): Paragraph => ({
  type: 'paragraph',
  children: [{ type: 'text', value: 'Then:' }],
});

const run = (...children: RootContent[]) => {
  const tree: Root = { type: 'root', children };
  remarkSnippetGroups()(tree);
  return tree.children;
};

/** Asserts that `node` is a `CodeSnippets` element and returns its parsed blocks */
const blocksOf = (node: unknown): SnippetBlock[] => {
  const element = node as MdxJsxFlowElement;
  expect(element.type).toBe('mdxJsxFlowElement');
  expect(element.name).toBe('CodeSnippets');
  expect(element.children).toEqual([]);
  const attribute = element.attributes.find(
    (attr) => attr.type === 'mdxJsxAttribute' && attr.name === 'blocks',
  );
  expect(typeof attribute?.value).toBe('string');
  return JSON.parse(attribute?.value as string) as SnippetBlock[];
};

test('groups adjacent fences with packageManager meta into one CodeSnippets element', () => {
  const children = run(
    code('packageManager="npm"', 'npx storybook init'),
    code('packageManager="pnpm"', 'pnpm dlx storybook init'),
    code('packageManager="yarn"', 'yarn dlx storybook init'),
  );
  expect(children).toHaveLength(1);
  expect(blocksOf(children[0])).toEqual([
    { lang: 'sh', value: 'npx storybook init', packageManager: 'npm' },
    { lang: 'sh', value: 'pnpm dlx storybook init', packageManager: 'pnpm' },
    { lang: 'sh', value: 'yarn dlx storybook init', packageManager: 'yarn' },
  ]);
});

test('leaves fences without the meta alone', () => {
  const plain = code(null, 'a');
  const highlighted = code('{1,3}', 'b', 'js');
  const children = run(plain, highlighted);
  expect(children).toEqual([plain, highlighted]);
  expect(children[1]).toEqual({
    type: 'code',
    lang: 'js',
    meta: '{1,3}',
    value: 'b',
  });
});

test('a paragraph between fences starts a new group', () => {
  const children = run(
    code('packageManager="npm"', 'npm i'),
    paragraph(),
    code('packageManager="pnpm"', 'pnpm i'),
  );
  expect(children.map((node) => node.type)).toEqual([
    'mdxJsxFlowElement',
    'paragraph',
    'mdxJsxFlowElement',
  ]);
  expect(blocksOf(children[0])).toEqual([
    { lang: 'sh', value: 'npm i', packageManager: 'npm' },
  ]);
  expect(blocksOf(children[2])).toEqual([
    { lang: 'sh', value: 'pnpm i', packageManager: 'pnpm' },
  ]);
});

test('a fence with a different meta key ends a group', () => {
  const titled = code('title="setup.sh"', 'echo done');
  const children = run(
    code('packageManager="npm"', 'npm i'),
    titled,
    code('packageManager="yarn"', 'yarn'),
  );
  expect(children.map((node) => node.type)).toEqual([
    'mdxJsxFlowElement',
    'code',
    'mdxJsxFlowElement',
  ]);
  expect(children[1]).toBe(titled);
  expect(blocksOf(children[2])).toEqual([
    { lang: 'sh', value: 'yarn', packageManager: 'yarn' },
  ]);
});

test('keeps a title on an ungrouped fence', () => {
  const titled = code('title="a.js"', 'export {};', 'js');
  const children = run(titled);
  expect(children).toEqual([
    { type: 'code', lang: 'js', meta: 'title="a.js"', value: 'export {};' },
  ]);
});

test('groups nested inside other nodes are handled too', () => {
  const list: RootContent = {
    type: 'list',
    children: [
      {
        type: 'listItem',
        children: [
          paragraph(),
          code('packageManager="npm"', 'npm i'),
          code('packageManager="yarn"', 'yarn', null),
        ],
      },
    ],
  };
  run(list);
  const [item] = list.children;
  expect(item.children[0].type).toBe('paragraph');
  expect(item.children).toHaveLength(2);
  expect(blocksOf(item.children[1])).toEqual([
    { lang: 'sh', value: 'npm i', packageManager: 'npm' },
    { lang: null, value: 'yarn', packageManager: 'yarn' },
  ]);
});

test('a package manager the snippets do not know fails with a clear message', () => {
  expect(() => run(code('packageManager="bun"'))).toThrow(
    /Unknown package manager "bun".*npm, npx, yarn, pnpm/,
  );
});
