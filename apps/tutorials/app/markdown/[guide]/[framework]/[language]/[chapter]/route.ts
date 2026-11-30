import { notFound } from 'next/navigation';
import {
  getChapter,
  getChapters,
  loadContent,
} from '../../../../../../lib/content';
import { showDrafts } from '../../../../../../lib/content/drafts';
import { isLocale } from '../../../../../../lib/i18n/locales';
import { chapterMarkdown } from '../../../../../../lib/markdown/documents';

interface Params {
  guide: string;
  framework: string;
  language: string;
  chapter: string;
}

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getChapters(loadContent(), { includeDrafts: showDrafts() }).map(
    ({ guide, framework, language, chapter }) => ({
      guide,
      framework,
      language,
      chapter,
    }),
  );
}

/**
 * A chapter page as Markdown, served at
 * `/<guide>/<framework>/<language>/<chapter>.md`
 */
export function GET(_request: Request, { params }: { params: Params }) {
  const { language } = params;
  if (!isLocale(language)) notFound();
  const index = loadContent();
  const chapter = getChapter(index, { ...params, language });
  if (!chapter) notFound();

  return new Response(chapterMarkdown(index, chapter), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Language': language,
      Vary: 'Accept',
    },
  });
}
