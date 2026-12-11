import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container } from '@repo/ui';
import { BackLink } from '../../components/guide/back-link';
import { ChapterList } from '../../components/guide/chapter-list';
import { Contributors } from '../../components/guide/contributors';
import { GuideHero } from '../../components/guide/guide-hero';
import { SiteHeader } from '../../components/site-header';
import { withBasePath } from '../../lib/base-path';
import {
  getDefaultTranslation,
  getGuide,
  getGuideLanguageLinks,
  getGuides,
  getTocEntries,
  loadContent,
} from '../../lib/content';
import { showDrafts } from '../../lib/content/drafts';
import { getLocaleName } from '../../lib/i18n/locales';
import { compileTutorialMdx } from '../../lib/mdx/compile';
import { guideMetadata } from '../../lib/metadata';

interface PageProps {
  params: { guide: string };
}

export const dynamicParams = false;

export function generateStaticParams(): PageProps['params'][] {
  return getGuides(loadContent(), { includeDrafts: showDrafts() }).map(
    (guide) => ({ guide: guide.slug }),
  );
}

export function generateMetadata({ params }: PageProps): Metadata {
  const guide = getGuide(loadContent(), params.guide);
  if (!guide) notFound();
  return guideMetadata(guide);
}

export default async function Page({ params }: PageProps) {
  const index = loadContent();
  const guide = getGuide(index, params.guide);
  if (!guide) notFound();

  const {
    title,
    heroDescription,
    overview,
    themeColor,
    themeGradientName,
    heroAnimationName,
    coverImagePath,
    contributorCount,
    authors,
    contributors,
  } = guide.frontmatter;
  const translation = getDefaultTranslation(index, guide.slug);
  const entries = translation
    ? getTocEntries(index, { guide: guide.slug, ...translation })
    : [];
  const languages = getGuideLanguageLinks(index, guide.slug).map(
    ({ language, href }) => ({
      name: getLocaleName(language),
      href,
      lang: language,
    }),
  );
  const stats = [
    ...(contributorCount
      ? [{ label: 'Contributors', value: contributorCount }]
      : []),
    { label: 'Chapters', value: entries.length },
  ];
  const body = await compileTutorialMdx(guide.body);

  return (
    <>
      <GuideHero
        ctaHref={entries[0]?.href}
        ctaLabel="Get started"
        description={heroDescription}
        imageAnimation={heroAnimationName === 'float' ? 'float' : null}
        imageSrc={coverImagePath ? withBasePath(coverImagePath) : undefined}
        languages={languages}
        stats={stats}
        themeColor={themeColor}
        themeGradientName={themeGradientName}
        title={title}
        top={
          <>
            <SiteHeader variant="home" />
            <Container>
              <BackLink />
            </Container>
          </>
        }
      />
      <Container className="grid grid-cols-1 gap-16 py-16 lg:grid-cols-2 lg:gap-20">
        <section>
          <h2 className="mb-3 text-2xl font-bold">Overview</h2>
          <p className="text-lg leading-8 text-zinc-700 dark:text-slate-300">
            {overview}
          </p>
          {entries.length > 0 ? (
            <>
              <h3 className="mb-5 mt-12 text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-slate-400">
                Table of Contents
              </h3>
              <ChapterList
                entries={entries.map((chapter) => ({
                  href: chapter.href,
                  title:
                    chapter.frontmatter.tocTitle ?? chapter.frontmatter.title,
                  description: chapter.frontmatter.description,
                  lang: chapter.language,
                }))}
              />
            </>
          ) : null}
        </section>
        {/* The body's first heading lines up with "Overview" beside it */}
        <div className="[&>:first-child]:mt-0">
          {body}
          <Contributors authors={authors} contributors={contributors} />
        </div>
      </Container>
    </>
  );
}
