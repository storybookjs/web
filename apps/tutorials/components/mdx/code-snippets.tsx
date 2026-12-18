import { highlightCode } from '@repo/ui/server';
import type { CodeSnippetsProps } from '@repo/utils';
import type { SnippetBlock } from '../../lib/mdx/remark-snippet-groups';
import { CodeSnippetsClient } from './code-snippets-client';

interface SnippetGroupProps {
  /** JSON of the group's `SnippetBlock[]`, as `remarkSnippetGroups` writes it */
  blocks: string;
}

/** A snippet with one variant per package manager, highlighted on the server */
export async function CodeSnippets({ blocks }: SnippetGroupProps) {
  const parsed = JSON.parse(blocks) as SnippetBlock[];

  const content: CodeSnippetsProps[] = await Promise.all(
    parsed.map(async ({ lang, value, packageManager }) => ({
      language: lang ?? undefined,
      packageManager,
      raw: value,
      content: await highlightCode(value, lang ?? undefined),
    })),
  );

  return <CodeSnippetsClient content={content} />;
}
