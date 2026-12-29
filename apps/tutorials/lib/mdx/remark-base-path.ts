import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { withBasePath } from '../base-path';

const rawElements = new Set(['img', 'source', 'video']);

/**
 * Serves the sources of raw media elements written as JSX in content (`img`,
 * `source`, `video`) under the base path. MDX renders such elements as plain
 * tags, so the `img` override never sees them. String `src` and `poster`
 * values get the base path. Markdown images, components, raw links (which
 * reach the `a` override) and expression values are left alone.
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
          attribute.type === 'mdxJsxAttribute' &&
          (attribute.name === 'src' || attribute.name === 'poster') &&
          typeof attribute.value === 'string'
        ) {
          attribute.value = withBasePath(attribute.value);
        }
      }
    });
  };
}
