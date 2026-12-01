import type { MDXComponents } from 'mdx/types';
import { compileMDX } from 'next-mdx-remote/rsc';
import type { ReactElement } from 'react';
import {
  mdxComponents,
  MDXRemoteOptionsWithDiffCopy,
  NewsletterForm,
} from '@repo/ui';
import { host } from '../../constants';
import { A } from '../../components/mdx/a';
import { Badge, Badges } from '../../components/mdx/badges';
import { TutorialCallout } from '../../components/mdx/callout';
import { CodeSnippets } from '../../components/mdx/code-snippets';
import { Img } from '../../components/mdx/img';
import { Todo } from '../../components/mdx/todo';
import { Video } from '../../components/mdx/video';
import { remarkBasePath } from './remark-base-path';
import { remarkRawElements } from './remark-raw-elements';
import { remarkSnippetGroups } from './remark-snippet-groups';

const options = {
  ...MDXRemoteOptionsWithDiffCopy,
  parseFrontmatter: false,
  // Values content may reference in JSX expressions, by these names
  scope: { host },
  mdxOptions: {
    ...MDXRemoteOptionsWithDiffCopy?.mdxOptions,
    remarkPlugins: [
      ...(MDXRemoteOptionsWithDiffCopy?.mdxOptions?.remarkPlugins ?? []),
      remarkSnippetGroups,
      remarkBasePath,
      remarkRawElements,
    ],
  },
};

/**
 * The components tutorial MDX renders with: the docs' elements, the
 * tutorials' overrides, and every component content may use by name.
 */
export const tutorialMdxComponents: MDXComponents = {
  ...(mdxComponents as MDXComponents),
  a: A,
  img: Img,
  Video,
  Callout: TutorialCallout,
  CodeSnippets,
  NewsletterForm,
  Badges,
  Badge,
  Todo,
};

/**
 * Compiles the MDX body of a guide or chapter, with the docs' code
 * highlighting and the tutorials' element overrides. A `diff` block copies
 * as the file it results in.
 *
 * @param source - MDX without frontmatter
 */
export async function compileTutorialMdx(
  source: string,
): Promise<ReactElement> {
  const { content } = await compileMDX({
    source,
    options,
    components: tutorialMdxComponents,
  });
  return content;
}
