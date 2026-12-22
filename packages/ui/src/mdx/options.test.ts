import { serialize } from 'next-mdx-remote/serialize';
import { visit } from 'unist-util-visit';
import { expect, test } from 'vitest';
import {
  copyDiffAsResult,
  createMdxOptions,
  type MdxOptionsSettings,
} from './options';

type Tree = Parameters<typeof visit>[0];

interface Element {
  type: 'element';
  tagName: string;
  properties: Record<string, unknown>;
}

/** The text each code block in `source` copies, with the options `settings` give */
async function copyTextsOf(
  source: string,
  settings?: MdxOptionsSettings,
): Promise<unknown[]> {
  const texts: unknown[] = [];
  const keepCopyTexts = () => (tree: Tree) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'pre') texts.push(node.properties.raw);
    });
  };
  await serialize(source, {
    mdxOptions: createMdxOptions({
      ...settings,
      rehypePlugins: [keepCopyTexts],
    }),
  });
  return texts;
}

const source = `
\`\`\`diff title="ci.yml"
 jobs:
   test:
-    if: false
+    if: true
     runs-on: ubuntu-latest
\`\`\`

\`\`\`js
-1 + 2;
\`\`\`
`;

test('code blocks copy as written by default', async () => {
  expect(await copyTextsOf(source)).toEqual([
    ' jobs:\n   test:\n-    if: false\n+    if: true\n     runs-on: ubuntu-latest\n',
    '-1 + 2;\n',
  ]);
});

test('copyDiffAsResult copies a diff block as the file it results in', async () => {
  expect(await copyTextsOf(source, { copyText: copyDiffAsResult })).toEqual([
    ' jobs:\n   test:\n    if: true\n     runs-on: ubuntu-latest\n',
    '-1 + 2;\n',
  ]);
});

test('copyText is given the code and the language of each block', async () => {
  const blocks: [string, string | undefined][] = [];

  await copyTextsOf(`${source}\n\`\`\`\nplain\n\`\`\`\n`, {
    copyText: (code, language) => {
      blocks.push([code, language]);
      return code;
    },
  });

  expect(blocks).toEqual([
    [
      ' jobs:\n   test:\n-    if: false\n+    if: true\n     runs-on: ubuntu-latest\n',
      'diff',
    ],
    ['-1 + 2;\n', 'js'],
    ['plain\n', undefined],
  ]);
});

test('a code block copies what copyText returns for it', async () => {
  expect(
    await copyTextsOf(source, {
      copyText: (code, language) =>
        `${String(language)}, ${String(code.length)} characters`,
    }),
  ).toEqual(['diff, 73 characters', 'js, 8 characters']);
});

test('extra remark plugins are added to the shared ones', async () => {
  const nodeTypes: string[] = [];
  const keepNodeTypes = () => (tree: Tree) => {
    visit(tree, (node) => {
      nodeTypes.push(node.type);
    });
  };

  await serialize('| a |\n| - |\n| b |\n', {
    mdxOptions: createMdxOptions({ remarkPlugins: [keepNodeTypes] }),
  });

  // The extra plugin ran, on a tree that GFM parsed the table of
  expect(nodeTypes).toContain('table');
});

test('extra rehype plugins run on highlighted code', async () => {
  const figures: Record<string, unknown>[] = [];
  const keepFigures = () => (tree: Tree) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'figure') figures.push(node.properties);
    });
  };

  await serialize('```js\nconst a = 1;\n```\n', {
    mdxOptions: createMdxOptions({ rehypePlugins: [keepFigures] }),
  });

  expect(figures).toHaveLength(1);
  expect(figures[0]).toHaveProperty('data-rehype-pretty-code-figure');
});
