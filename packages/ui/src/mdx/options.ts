import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { type Options, rehypePrettyCode } from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { getHighlighter } from 'shiki';
import { visit } from 'unist-util-visit';
import { getCopyText } from './copy-text';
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

interface OptionsSettings {
  /**
   * Whether a `diff` block copies as the file it results in (see
   * `getCopyText`) rather than as written
   */
  diffCopiesResult: boolean;
}

/**
 * TODO: I think this file may need to do the same processing as in
 * apps/frontpage/components/docs/mdx/code-snippets/utils/get-metadata.ts
 */
const createMDXRemoteOptions = ({
  diffCopiesResult,
}: OptionsSettings): MDXRemoteProps['options'] => ({
  parseFrontmatter: true,
  mdxOptions: {
    remarkPlugins: [remarkGfm],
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

            node.raw = diffCopiesResult ? getCopyText(raw, lang) : raw;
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
    ],
    format: 'mdx',
  },
});

/** MDX options for the docs' code blocks. Every block copies as written. */
export const MDXRemoteOptions: MDXRemoteProps['options'] =
  createMDXRemoteOptions({
    diffCopiesResult: false,
  });

/**
 * The same options, except that a `diff` block copies as the file it results
 * in: lines starting with `-` are left out and the leading `+` of added lines
 * is dropped. For content whose `diff` blocks are whole files with the
 * changed lines marked.
 */
export const MDXRemoteOptionsWithDiffCopy: MDXRemoteProps['options'] =
  createMDXRemoteOptions({
    diffCopiesResult: true,
  });
