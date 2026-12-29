import { notFound } from 'next/navigation';
import { getGuide, getGuides, loadContent } from '../../../lib/content';
import { showDrafts } from '../../../lib/content/drafts';
import { guideMarkdown } from '../../../lib/markdown/documents';

interface Params {
  guide: string;
}

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getGuides(loadContent(), { includeDrafts: showDrafts() }).map(
    (guide) => ({ guide: guide.slug }),
  );
}

/** A guide page as Markdown, served at `/<guide>.md` */
export function GET(_request: Request, { params }: { params: Params }) {
  const index = loadContent();
  const guide = getGuide(index, params.guide);
  if (!guide) notFound();

  return new Response(guideMarkdown(index, guide), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
    },
  });
}
