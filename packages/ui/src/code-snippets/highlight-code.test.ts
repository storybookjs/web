import { expect, test } from 'vitest';
import { highlightCode } from './highlight-code';

test('highlights a known language', async () => {
  expect(await highlightCode('const a = 1', 'js')).toContain('<pre');
});
test('renders an unknown language as plain text', async () => {
  const html = await highlightCode('hello world', 'not-a-language');
  expect(html).toContain('<pre');
  expect(html).toContain('hello world');
});
test('renders a missing language as plain text', async () => {
  expect(await highlightCode('hello world')).toContain('hello world');
});

/** The tokens of a line of highlighted HTML, each with its text and style */
const tokensOf = (html: string, line: number) =>
  (html.split('<span data-line="">')[line] ?? '')
    .split('<span style="')
    .slice(1)
    .map((token) => {
      const [style, rest = ''] = token.split('">');
      return { text: rest.slice(0, rest.indexOf('<')), style };
    });

test('colours the imports and JSX of an MDX block as TSX', async () => {
  const mdx = await highlightCode(
    'import { Meta } from \'@storybook/addon-docs/blocks\';\n\n<Meta title="Button" />',
    'mdx',
  );
  const tsx = await highlightCode(
    "import { Meta } from '@storybook/addon-docs/blocks';",
    'tsx',
  );

  expect(tokensOf(mdx, 1)[0]).toEqual(tokensOf(tsx, 1)[0]);
  expect(tokensOf(mdx, 1)[0]?.text).toBe('import');
  expect(tokensOf(mdx, 3).map(({ text }) => text)).toContain('Meta');
});
