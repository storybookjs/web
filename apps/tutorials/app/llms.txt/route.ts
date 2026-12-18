import { loadContent } from '../../lib/content';
import { showDrafts } from '../../lib/content/drafts';
import { llmsTxt } from '../../lib/markdown/documents';

export const dynamic = 'force-static';

/** The index of the tutorials' Markdown, in the llms.txt format */
export function GET(): Response {
  return new Response(llmsTxt(loadContent(), { includeDrafts: showDrafts() }), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      Vary: 'Accept',
    },
  });
}
