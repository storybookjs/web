import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { withBasePath } from '../base-path';
import { resolveHref } from './resolve-href';

const rawElements = new Set(['img', 'a', 'source', 'video']);

/**
 * Serves the URLs of raw HTML elements written as JSX in content (`img`, `a`,
 * `source`, `video`) under the base path. MDX passes such elements through
 * as they are, so the `img` and `a` overrides never see them. String `src`
 * and `poster` values get the base path; an `a` element's `href` gets it too,
 * with the trailing slash of a page URL when it links to a page. Markdown
 * images and links, components and expression values are left alone.
 */
export function remarkBasePath(): (tree: Root) => void {
  return (tree) => {
    visit(tree, (node) => {
      if (
        node.type !== 'mdxJsxFlowElement' &&
        node.type !== 'mdxJsxTextElement'
      ) {
        return;
      }
      if (!node.name || !rawElements.has(node.name)) return;

      for (const attribute of node.attributes) {
        if (
          attribute.type !== 'mdxJsxAttribute' ||
          typeof attribute.value !== 'string'
        ) {
          continue;
        }
        if (attribute.name === 'src' || attribute.name === 'poster') {
          attribute.value = withBasePath(attribute.value);
        } else if (attribute.name === 'href' && node.name === 'a') {
          attribute.value = withBasePath(resolveHref(attribute.value).href);
        }
      }
    });
  };
}
