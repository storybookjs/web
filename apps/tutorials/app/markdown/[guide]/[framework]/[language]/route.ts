import { notFound } from 'next/navigation';
import {
  getGuides,
  getTranslations,
  loadContent,
} from '../../../../../lib/content';
import { showDrafts } from '../../../../../lib/content/drafts';
import { isLocale } from '../../../../../lib/i18n/locales';
import { wholeGuideMarkdown } from '../../../../../lib/markdown/documents';

interface Params {
  guide: string;
  framework: string;
  language: string;
}

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  const index = loadContent();
  return getGuides(index, { includeDrafts: showDrafts() }).flatMap((guide) =>
    getTranslations(index, guide.slug).map(({ framework, language }) => ({
      guide: guide.slug,
      framework,
      language,
    })),
  );
}

/**
 * Every chapter of one translation of a guide as one Markdown document, served
 * at `/<guide>/<framework>/<language>.md`
 */
export function GET(_request: Request, { params }: { params: Params }) {
  const { guide, framework, language } = params;
  if (!isLocale(language)) notFound();
  const markdown = wholeGuideMarkdown(loadContent(), {
    guide,
    framework,
    language,
  });
  if (markdown === null) notFound();

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Language': language,
      Vary: 'Accept',
    },
  });
}
