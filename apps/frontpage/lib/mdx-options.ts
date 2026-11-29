import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { createMdxOptions } from '@repo/ui';

/** The options the site compiles MDX with: the docs and the recipes */
export const mdxRemoteOptions: MDXRemoteProps['options'] = {
  parseFrontmatter: true,
  mdxOptions: createMdxOptions(),
};
