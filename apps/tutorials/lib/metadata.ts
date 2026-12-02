import type { Metadata } from 'next';
import { absoluteUrl } from './base-path';
import type { Chapter, ContentIndex, Guide } from './content';
import { markdownUrl } from './markdown/urls';

/**
 * The guide page's title, description, canonical URL, Markdown twin and social
 * cards. The card image is the guide's own `opengraph-cover.jpg`. Open Graph
 * and Twitter fields replace the root layout's as a whole, so each is complete
 * here.
 */
export function guideMetadata(guide: Guide): Metadata {
  const { title, description } = guide.frontmatter;
  return pageMetadata({
    title,
    description,
    href: guide.href,
    guide: guide.slug,
  });
}

/**
 * The chapter page's metadata, as for its guide's page but with the chapter's
 * title and description. Each language the chapter exists in, within the same
 * guide and framework, is listed as an alternate, with English as the default
 * when the chapter has an English version.
 */
export function chapterMetadata(
  index: ContentIndex,
  chapter: Chapter,
): Metadata {
  const { title, description } = chapter.frontmatter;
  const translations = index.chapters.filter(
    (other) =>
      other.guide === chapter.guide &&
      other.framework === chapter.framework &&
      other.chapter === chapter.chapter,
  );
  const languages: Record<string, string> = Object.fromEntries(
    translations.map((other) => [other.language, absoluteUrl(other.href)]),
  );
  if (languages.en) languages['x-default'] = languages.en;

  const metadata = pageMetadata({
    title,
    description,
    href: chapter.href,
    guide: chapter.guide,
  });
  return {
    ...metadata,
    alternates: { ...metadata.alternates, languages },
  };
}

function pageMetadata({
  title,
  description,
  href,
  guide,
}: {
  title: string;
  description: string;
  href: string;
  guide: string;
}): Metadata {
  const url = absoluteUrl(href);
  const image = absoluteUrl(`/${guide}/opengraph-cover.jpg`);

  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { 'text/markdown': markdownUrl(href) },
    },
    openGraph: { title, description, url, images: [image] },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}
