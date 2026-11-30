import { isValidElement, type ReactNode } from 'react';

function rawText(node: ReactNode): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number' || typeof node === 'bigint') return String(node);
  if (Array.isArray(node)) return node.map(rawText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return rawText(node.props.children);
  }
  return '';
}

/**
 * The text a reader sees in `node`: the strings and numbers of the elements'
 * children, in order, with whitespace runs collapsed to one space and the
 * ends trimmed. Elements are read as written, not rendered, so a component
 * contributes the text of its children only.
 */
export function textContent(node: ReactNode): string {
  return rawText(node).replace(/\s+/g, ' ').trim();
}
