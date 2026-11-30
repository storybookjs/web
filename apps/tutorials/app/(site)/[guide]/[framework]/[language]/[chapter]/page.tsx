import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterNav, LinkCard, SubHeader } from '@repo/ui';
import { cn } from '@repo/utils';
import { ChapterLinks } from '../../../../../../components/chapter/chapter-links';
import { CopyMarkdownButton } from '../../../../../../components/chapter/copy-markdown-button';
import { EditLink } from '../../../../../../components/chapter/edit-link';
import { FrameworkSelector } from '../../../../../../components/chapter/framework-selector';
import { LanguageSelector } from '../../../../../../components/chapter/language-selector';
import { TranslationNotice } from '../../../../../../components/chapter/translation-notice';
import {
  type ContentIndex,
  getChapter,
  getChapters,
  getGuide,
  getNextChapter,
  getTocEntries,
  loadContent,
} from '../../../../../../lib/content';
import { showDrafts } from '../../../../../../lib/content/drafts';
import { isTranslationUpToDate } from '../../../../../../lib/content/translation-status';
import { getDictionary } from '../../../../../../lib/i18n/get-dictionary';
import {
  getLanguageAttributes,
  isLocale,
} from '../../../../../../lib/i18n/locales';
import { compileTutorialMdx } from '../../../../../../lib/mdx/compile';
import { chapterMetadata } from '../../../../../../lib/metadata';
import { site } from '../../../../../../lib/site';

interface PageProps {
  params: {
    guide: string;
    framework: string;
    language: string;
    chapter: string;
  };
}

export const dynamicParams = false;

export function generateStaticParams(): PageProps['params'][] {
  return getChapters(loadContent(), { includeDrafts: showDrafts() }).map(
    ({ guide, framework, language, chapter }) => ({
      guide,
      framework,
      language,
      chapter,
    }),
  );
}

function findChapter(index: ContentIndex, params: PageProps['params']) {
  const { language } = params;
  if (!isLocale(language)) return undefined;
  return getChapter(index, { ...params, language });
}

export function generateMetadata({ params }: PageProps): Metadata {
  const index = loadContent();
  const chapter = findChapter(index, params);
  if (!chapter) notFound();
  return chapterMetadata(index, chapter);
}

/**
 * Spacing for the figures, images and disclosures content writes as raw HTML,
 * which the shared Markdown components leave unstyled. Figures of code blocks
 * bring their own. A raw image is centred at the size its attributes and
 * inline styles give it, within the column: an inline `max-width` caps its
 * width rather than replacing the column's limit, and its `height` attribute
 * is honoured over the base styles' `height: auto`, scaling without
 * distortion where the column is narrower.
 */
const bodyClassName = cn(
  '[&>figure:not([data-rehype-pretty-code-figure])]:my-8',
  '[&>figure>img]:mx-auto',
  '[&>img]:mx-auto [&>img]:my-8 [&>img[style*=max-width]]:w-full',
  '[&>img[height]]:object-contain [&>img[height]]:[height:revert-layer]',
  '[&>figure>figcaption]:mt-3 [&>figure>figcaption]:text-center [&>figure>figcaption]:text-sm [&>figure>figcaption]:text-zinc-600 dark:[&>figure>figcaption]:text-slate-400',
  '[&>details]:mb-6 [&>details>summary]:mb-4 [&>details>summary]:cursor-pointer [&>details>summary]:font-bold',
);

export default async function Page({ params }: PageProps) {
  const index = loadContent();
  const chapter = findChapter(index, params);
  const guide = getGuide(index, params.guide);
  if (!chapter || !guide) notFound();

  const { language } = chapter;
  const { title, description } = chapter.frontmatter;
  const dictionary = getDictionary(language);
  const entries = getTocEntries(index, chapter).map((entry) => ({
    href: entry.href,
    title: entry.frontmatter.tocTitle ?? entry.frontmatter.title,
    lang: entry.language,
  }));
  const nextChapter = getNextChapter(index, chapter);
  const fileUrl = `${site.repoUrl}/blob/${site.repoBranch}/${site.contentPath}/${chapter.filePath}`;
  const body = await compileTutorialMdx(chapter.body);

  return (
    <>
      <SubHeader
        className="max-sm:!mb-10 max-sm:!h-auto max-sm:flex-col max-sm:!items-start max-sm:gap-3 max-sm:py-4"
        leftHref={guide.href}
        leftLabel={`Back to ${guide.frontmatter.title}`}
        right={
          <div className="flex items-center gap-2">
            <FrameworkSelector chapter={chapter} index={index} />
            <LanguageSelector
              chapter={chapter}
              helpTranslateLabel={dictionary.helpTranslate}
              index={index}
            />
          </div>
        }
      />
      <div className="flex flex-col gap-10 pb-16 md:flex-row md:gap-12 lg:gap-16">
        {/*
          The shared component's sticky offset would put the list flush
          against the header. Each title takes its direction from its own
          text, so right-to-left titles read correctly in the list.
        */}
        <ChapterNav
          activeHref={chapter.href}
          className="border-b border-zinc-200 pb-8 md:!top-24 md:w-56 md:flex-none md:border-0 md:pb-0 dark:border-slate-800 [&_a]:text-left [&_a]:[unicode-bidi:plaintext]"
          entries={entries}
          label={dictionary.chapters}
        />
        <article className="mx-auto w-full min-w-0 max-w-[720px] flex-1">
          {/*
            The chapter's own text carries its language. The copy button,
            the cards and the edit link are labelled in English or with
            dictionary strings, which fall back to English; the
            next-chapter card marks only its title and description with
            the chapter's language.
          */}
          <h1
            className="mb-4 text-4xl font-bold text-black dark:text-white"
            {...getLanguageAttributes(language)}
          >
            {title}
          </h1>
          <div className="mb-6">
            <CopyMarkdownButton href={chapter.href} />
          </div>
          <div {...getLanguageAttributes(language)}>
            <p className="mb-10 text-xl leading-8 text-zinc-600 dark:text-slate-400">
              {description}
            </p>
            {isTranslationUpToDate(chapter) === false ? (
              <TranslationNotice
                href={fileUrl}
                linkLabel={dictionary.translationOutdatedLink}
                message={dictionary.translationOutdated}
              />
            ) : null}
            <div className={bodyClassName}>{body}</div>
          </div>
          <ChapterLinks
            chapter={chapter}
            dictionary={dictionary}
            guide={guide}
          />
          {nextChapter ? (
            <LinkCard
              action={dictionary.nextChapter}
              className="mt-12"
              description={nextChapter.frontmatter.description}
              href={nextChapter.href}
              lang={language}
              title={nextChapter.frontmatter.title}
            />
          ) : null}
          <EditLink href={fileUrl} label={dictionary.editOnGithub} />
        </article>
      </div>
    </>
  );
}
