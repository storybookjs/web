import type { Code, Root, RootContent } from 'mdast';
import { visit } from 'unist-util-visit';
import { packageManagers } from '@repo/utils';

/** One fence of a snippet group: the same command for one package manager */
export interface SnippetBlock {
  lang: string | null;
  value: string;
  packageManager: string;
}

/** A block-level JSX element, which MDX's syntax types add to mdast */
export type MdxJsxFlowElement = Extract<
  RootContent,
  { type: 'mdxJsxFlowElement' }
>;

const metaKey = 'packageManager="';
const packageManagerMeta = /(?:^|\s)packageManager="[^"]*"/;
const knownPackageManagers: readonly string[] = packageManagers.map(
  ({ id }) => id,
);

function getPackageManager(node: RootContent): string | null {
  if (node.type !== 'code' || !node.meta) return null;
  const match = packageManagerMeta.exec(node.meta);
  if (!match) return null;
  const id = match[0].trimStart().slice(metaKey.length, -1);
  if (!knownPackageManagers.includes(id)) {
    throw new Error(
      `Unknown package manager "${id}" in a code fence; expected one of ${knownPackageManagers.join(', ')}`,
    );
  }
  return id;
}

function toElement(run: Code[], blocks: SnippetBlock[]): MdxJsxFlowElement {
  const start = run[0].position?.start;
  const end = run[run.length - 1].position?.end;
  return {
    type: 'mdxJsxFlowElement',
    name: 'CodeSnippets',
    attributes: [
      {
        type: 'mdxJsxAttribute',
        name: 'blocks',
        value: JSON.stringify(blocks),
      },
    ],
    children: [],
    ...(start && end ? { position: { start, end } } : {}),
  };
}

function groupSnippets(children: RootContent[]): RootContent[] {
  const grouped: RootContent[] = [];
  let run: Code[] = [];
  let blocks: SnippetBlock[] = [];

  const flush = (): void => {
    if (run.length > 0) grouped.push(toElement(run, blocks));
    run = [];
    blocks = [];
  };

  for (const node of children) {
    const packageManager = getPackageManager(node);
    if (packageManager === null || node.type !== 'code') {
      flush();
      grouped.push(node);
    } else {
      run.push(node);
      blocks.push({
        lang: node.lang ?? null,
        value: node.value,
        packageManager,
      });
    }
  }
  flush();

  return grouped;
}

/**
 * Replaces each run of adjacent code fences whose meta has
 * `packageManager="…"` (for example `sh packageManager="pnpm"`) with one
 * `<CodeSnippets blocks="…" />` element, where `blocks` is the JSON of the
 * run's `SnippetBlock[]`. The reader picks a package manager and every
 * snippet on the site follows that choice.
 *
 * Fences without that meta are left alone, and anything between two fences,
 * including a fence without it, starts a new group. A package manager the
 * snippets do not know fails the compile.
 */
export function remarkSnippetGroups(): (tree: Root) => void {
  return (tree) => {
    visit(tree, (node) => {
      if (!('children' in node)) return;
      const parent = node as { children: RootContent[] };
      if (parent.children.some((child) => getPackageManager(child) !== null)) {
        parent.children = groupSnippets(parent.children);
      }
    });
  };
}
