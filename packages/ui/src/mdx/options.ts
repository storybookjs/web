import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { type Options, rehypePrettyCode } from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { getHighlighter } from 'shiki';
import { visit } from 'unist-util-visit';
import type { CopyText } from './copy-text';
import { firefoxThemeLight } from './themes/firefox-theme-vscode';
import { oneDarkPro } from './themes/one-dark-pro';

/**
 * The highlighter, with TSX loaded besides the languages code blocks name:
 * an MDX block colours its imports, exports and JSX as TSX
 */
const getHighlighterWithTsx: NonNullable<Options['getHighlighter']> = (
  options,
) => getHighlighter({ ...options, langs: [...(options.langs ?? []), 'tsx'] });

export const rehypePrettyCodeOptions = {
  theme: {
    dark: oneDarkPro,
    light: firefoxThemeLight,
  },
  getHighlighter: getHighlighterWithTsx,
};

interface NodeProps {
  type?: string;
  tagName?: string;
  properties: string[];
  raw: string;
  children: {
    properties: {
      raw: string;
      className?: string[];
    };
    tagName: string;
    raw: string;
    children: {
      value: string;
    }[];
  }[];
}

/** The `mdxOptions` of the options next-mdx-remote compiles with */
export type MdxOptions = NonNullable<
  NonNullable<MDXRemoteProps['options']>['mdxOptions']
>;

type Plugins = NonNullable<MdxOptions['remarkPlugins']>;

export interface MdxOptionsSettings {
  /** What a code block's copy button copies. By default, the code as written. */
  copyText?: CopyText;
  /** Remark plugins to run after the shared ones */
  remarkPlugins?: Plugins;
  /**
   * Rehype plugins to run after the shared ones. They get code blocks
   * highlighted: each is a `figure` whose `pre` has the copy text as `raw`.
   */
  rehypePlugins?: Plugins;
}

const copyAsWritten: CopyText = (code) => code;

/**
 * Returns the `mdxOptions` to compile MDX with when it renders with
 * `mdxComponents`: GFM, heading ids, and highlighted code blocks that carry
 * the text their copy button copies.
 *
 * Each app calls this for its own content, with the copy behaviour and the
 * plugins that content needs. What next-mdx-remote takes besides
 * `mdxOptions`, like `parseFrontmatter` and `scope`, is the caller's to set.
 *
 * TODO: I think this file may need to do the same processing as in
 * apps/frontpage/components/docs/mdx/code-snippets/utils/get-metadata.ts
 */
export function createMdxOptions({
  copyText = copyAsWritten,
  remarkPlugins = [],
  rehypePlugins = [],
}: MdxOptionsSettings = {}): MdxOptions {
  return {
    remarkPlugins: [remarkGfm, ...remarkPlugins],
    rehypePlugins: [
      rehypeSlug,
      // Get the raw code from the pre tag
      // This is used to get the raw code for the pre component
      // Solution found here: https://claritydev.net/blog/copy-to-clipboard-button-nextjs-mdx-rehype
      () => (tree) => {
        visit(tree, (node: NodeProps) => {
          if (node.type === 'element' && node.tagName === 'pre') {
            const [codeEl] = node.children;

            if (codeEl.tagName !== 'code') return;

            const raw = codeEl.children[0].value;
            const lang = codeEl.properties.className
              ?.find((name) => name.startsWith('language-'))
              ?.slice('language-'.length);

            node.raw = copyText(raw, lang);
          }
        });
      },
      [rehypePrettyCode, rehypePrettyCodeOptions] as never,
      // After the code is formatted, we need to get the raw code
      // This is used to get the raw code for the pre component
      () => (tree) => {
        visit(tree, 'element', (node: NodeProps) => {
          if (node.type === 'element' && node.tagName === 'figure') {
            if (!('data-rehype-pretty-code-figure' in node.properties)) {
              return;
            }

            for (const child of node.children) {
              if (child.tagName === 'pre') {
                child.properties.raw = node.raw;
              }
            }
          }
        });
      },
      ...rehypePlugins,
    ],
    format: 'mdx',
  };
}

export { copyDiffAsResult, type CopyText } from './copy-text';
