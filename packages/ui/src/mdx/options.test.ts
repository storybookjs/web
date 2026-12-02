import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { serialize } from 'next-mdx-remote/serialize';
import { visit } from 'unist-util-visit';
import { expect, test } from 'vitest';
import { MDXRemoteOptions, MDXRemoteOptionsWithDiffCopy } from './options';

interface Element {
  type: 'element';
  tagName: string;
  properties: Record<string, unknown>;
}

/** The text each code block in `source` copies, compiled with `options` */
async function copyTextsOf(
  source: string,
  options: MDXRemoteProps['options'],
): Promise<unknown[]> {
  const texts: unknown[] = [];
  const keepCopyTexts = () => (tree: Parameters<typeof visit>[0]) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'pre') texts.push(node.properties.raw);
    });
  };
  await serialize(source, {
    mdxOptions: {
      ...options?.mdxOptions,
      rehypePlugins: [
        ...(options?.mdxOptions?.rehypePlugins ?? []),
        keepCopyTexts,
      ],
    },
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

test('MDXRemoteOptions copies every block as written', async () => {
  expect(await copyTextsOf(source, MDXRemoteOptions)).toEqual([
    ' jobs:\n   test:\n-    if: false\n+    if: true\n     runs-on: ubuntu-latest\n',
    '-1 + 2;\n',
  ]);
});

test('MDXRemoteOptionsWithDiffCopy copies a diff block as the resulting file', async () => {
  expect(await copyTextsOf(source, MDXRemoteOptionsWithDiffCopy)).toEqual([
    ' jobs:\n   test:\n    if: true\n     runs-on: ubuntu-latest\n',
    '-1 + 2;\n',
  ]);
});
