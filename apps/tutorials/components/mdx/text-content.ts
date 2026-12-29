import { isValidElement, type ReactNode } from 'react';
import { mdxComponents } from '@repo/ui';

/**
 * Element types that render as blocks. Their text is kept apart from that of
 * their neighbours, as a reader sees adjacent paragraphs or list items.
 */
const blockTypes = new Set<unknown>([
  ...[
    'p',
    'div',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'ul',
    'ol',
    'li',
    'pre',
    'blockquote',
    'table',
    'tr',
    'td',
    'th',
    'figure',
    'figcaption',
    'hr',
    'br',
  ],
  mdxComponents.p,
  mdxComponents.h1,
  mdxComponents.h2,
  mdxComponents.h3,
  mdxComponents.h4,
  mdxComponents.h5,
  mdxComponents.ul,
  mdxComponents.ol,
  mdxComponents.li,
  mdxComponents.pre,
  mdxComponents.table,
  mdxComponents.tr,
  mdxComponents.td,
  mdxComponents.th,
  mdxComponents.figure,
  mdxComponents.figcaption,
  mdxComponents.hr,
]);

function rawText(node: ReactNode): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number' || typeof node === 'bigint') return String(node);
  if (Array.isArray(node)) return node.map(rawText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    const text = rawText(node.props.children);
    return blockTypes.has(node.type) ? ` ${text} ` : text;
  }
  return '';
}

/**
 * The text a reader sees in `node`: the strings and numbers of the elements'
 * children, in order, with blocks such as paragraphs and list items kept
 * apart, whitespace runs collapsed to one space and the ends trimmed.
 * Elements are read as written, not rendered, so a component contributes the
 * text of its children only.
 */
export function textContent(node: ReactNode): string {
  return rawText(node).replace(/\s+/g, ' ').trim();
}
