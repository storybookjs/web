import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { createMdxOptions } from '@repo/ui';

/** The options the site compiles MDX with: the docs and the recipes */
export const mdxRemoteOptions: MDXRemoteProps['options'] = {
  parseFrontmatter: true,
  // Diff blocks copy as written, not with copyDiffAsResult: the docs mark
  // changed lines in two styles (`+ import` and `+  "key"`), and no one rule
  // drops the markers of both without leaving the indent wrong
  mdxOptions: createMdxOptions(),
};
