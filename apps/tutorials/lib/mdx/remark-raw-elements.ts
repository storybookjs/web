import type { Root, RootContent } from 'mdast';

/** Elements that also come from Markdown syntax, and so have a component in the map */
const markdownElements = new Set([
  'a',
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'ul',
  'ol',
  'li',
  'code',
  'hr',
  'table',
  'tr',
  'td',
  'th',
]);

/**
 * What MDX records on an element written as JSX (`<h1>`), as opposed to one
 * produced from Markdown (`# hi`): it renders the former as a plain tag,
 * without the component map.
 */
export interface ExplicitJsxData {
  _mdxExplicitJsx?: boolean | null;
}

type JsxElement = Extract<
  RootContent,
  { type: 'mdxJsxFlowElement' | 'mdxJsxTextElement' }
>;

const isJsx = (node: Root | RootContent): node is JsxElement =>
  node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';

/**
 * Renders raw HTML elements written as JSX in content through the component
 * map, like the Markdown they stand for: `a`, `p`, `h1`–`h5`, `ul`, `ol`,
 * `li`, `code`, `hr`, `table`, `tr`, `td` and `th`. Their attributes become
 * the component's props. MDX otherwise renders elements written as JSX as
 * plain tags, which the site's styles leave unstyled.
 *
 * A `code` inside a raw `pre` stays a plain tag, as do all other elements:
 * `img`, `video` and `source` keep their attributes, and `figure` and
 * `figcaption` in the map belong to code blocks, where the caption is hidden.
 *
 * The step relies on `_mdxExplicitJsx`, a marker internal to MDX rather than
 * part of its API. The compile tests in `compile.test.tsx`, which check that
 * raw elements render as their components, are what detect a change in that
 * behaviour when `@mdx-js/mdx` or `next-mdx-remote` is upgraded.
 */
export function remarkRawElements(): (tree: Root) => void {
  const walk = (node: Root | RootContent, inPre: boolean): void => {
    if (isJsx(node) && node.name && markdownElements.has(node.name)) {
      const data = node.data as ExplicitJsxData | undefined;
      if (data?._mdxExplicitJsx && !(node.name === 'code' && inPre)) {
        data._mdxExplicitJsx = false;
      }
    }
    if (!('children' in node)) return;
    const childrenInPre = inPre || (isJsx(node) && node.name === 'pre');
    for (const child of node.children) walk(child, childrenInPre);
  };

  return (tree) => {
    walk(tree, false);
  };
}
