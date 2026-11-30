import { absoluteUrl } from '../base-path';
import {
  type Chapter,
  type ContentIndex,
  getGuide,
  getGuides,
  getNextChapter,
  getTocEntries,
  getTranslations,
  type Guide,
} from '../content';
import { getFrameworkName } from '../frameworks';
import { getLocaleName, type Locale } from '../i18n/locales';
import { site } from '../site';
import { mdxToMarkdown } from './convert';
import { markdownUrl, wholeGuideHref } from './urls';

interface Translation {
  framework: string;
  language: Locale;
}

/**
 * The Markdown of a chapter: its title and description, a line naming its
 * guide and translation, its text, and a link to the next chapter's Markdown
 * when there is one.
 */
export function chapterMarkdown(index: ContentIndex, chapter: Chapter): string {
  const guide = guideOf(index, chapter.guide);
  const next = getNextChapter(index, chapter);
  return document([
    `# ${chapter.frontmatter.title}`,
    chapter.frontmatter.description,
    `> Chapter of ${guide.frontmatter.title} (${translationName(chapter)}). [Web page](${absoluteUrl(chapter.href)}) · [Whole guide as Markdown](${wholeGuideUrl(guide.slug, chapter)})`,
    mdxToMarkdown(chapter.body),
    next &&
      `Next chapter: [${next.frontmatter.title}](${markdownUrl(next.href)})`,
  ]);
}

/**
 * The Markdown of a guide's page: its description and overview, its text, its
 * table of contents in the default translation, and a link to the whole
 * guide's Markdown in each translation.
 */
export function guideMarkdown(index: ContentIndex, guide: Guide): string {
  const translations = getTranslations(index, guide.slug);
  const toc = tocOf(index, guide.slug, translations);
  return document([
    `# ${guide.frontmatter.title}`,
    guide.frontmatter.heroDescription,
    '## Overview',
    guide.frontmatter.overview,
    mdxToMarkdown(guide.body),
    toc.length > 0 && '## Table of contents',
    toc
      .map(
        (chapter, position) =>
          `${String(position + 1)}. [${chapter.frontmatter.title}](${markdownUrl(chapter.href)}): ${chapter.frontmatter.description}`,
      )
      .join('\n'),
    translations.length > 0 && '## Translations',
    translations
      .map(
        (translation) =>
          `- [${translationName(translation)}](${wholeGuideUrl(guide.slug, translation)})`,
      )
      .join('\n'),
  ]);
}

/**
 * Every chapter of one translation of a guide in one document, in table of
 * contents order. Each chapter is a `##` section; its own headings move down
 * one level. Null when the guide has no chapters in that translation.
 */
export function wholeGuideMarkdown(
  index: ContentIndex,
  ref: { guide: string; framework: string; language: Locale },
): string | null {
  const guide = getGuide(index, ref.guide);
  const hasTranslation = getTranslations(index, ref.guide).some(
    (translation) =>
      translation.framework === ref.framework &&
      translation.language === ref.language,
  );
  if (!guide || !hasTranslation) return null;

  return document([
    `# ${guide.frontmatter.title}`,
    `> ${translationName(ref)}: every chapter in one document. [Web page](${absoluteUrl(guide.href)}) · [Guide overview as Markdown](${markdownUrl(guide.href)})`,
    guide.frontmatter.overview,
    ...getTocEntries(index, ref).flatMap((chapter) => [
      `## ${chapter.frontmatter.title}`,
      chapter.frontmatter.description,
      mdxToMarkdown(chapter.body, { headingOffset: 1 }),
    ]),
  ]);
}

/**
 * The index of the tutorials' Markdown, in the llms.txt format: for each
 * guide, its overview, its whole guide in each translation and its chapters
 * in the default translation.
 */
export function llmsTxt(
  index: ContentIndex,
  options: { includeDrafts: boolean },
): string {
  return document([
    `# ${site.title}`,
    `> ${site.description}`,
    'Every tutorial page is also available as Markdown. Each guide below lists its overview, the whole guide in one document for each framework and language, and its chapters (in React and English where the guide has them).',
    ...getGuides(index, options).flatMap((guide) => {
      const translations = getTranslations(index, guide.slug);
      return [
        `## ${guide.frontmatter.title}`,
        [
          `- [Overview](${markdownUrl(guide.href)}): ${guide.frontmatter.description}`,
          ...translations.map(
            (translation) =>
              `- [Whole guide: ${translationName(translation)}](${wholeGuideUrl(guide.slug, translation)}): every chapter in one document`,
          ),
          ...tocOf(index, guide.slug, translations).map(
            (chapter) =>
              `- [${chapter.frontmatter.title}](${markdownUrl(chapter.href)}): ${chapter.frontmatter.description}`,
          ),
        ].join('\n'),
      ];
    }),
  ]);
}

function guideOf(index: ContentIndex, slug: string): Guide {
  const guide = getGuide(index, slug);
  if (!guide) throw new Error(`No guide ${slug}`);
  return guide;
}

/**
 * The table of contents of a guide's default translation: React in English
 * when the guide has it, else its first translation
 */
function tocOf(
  index: ContentIndex,
  guide: string,
  translations: Translation[],
): Chapter[] {
  const translation =
    translations.find(
      ({ framework, language }) => framework === 'react' && language === 'en',
    ) ?? translations[0];
  return translation ? getTocEntries(index, { guide, ...translation }) : [];
}

/** A translation as a reader names it, e.g. "React, Español" */
function translationName({ framework, language }: Translation): string {
  return `${getFrameworkName(framework)}, ${getLocaleName(language)}`;
}

function wholeGuideUrl(
  guide: string,
  { framework, language }: Translation,
): string {
  return absoluteUrl(wholeGuideHref(guide, framework, language));
}

/**
 * Blocks of Markdown as one document: separated by a blank line, without
 * empty blocks, ending with one newline
 */
function document(blocks: (string | false | null)[]): string {
  const content = blocks
    .filter((block): block is string => typeof block === 'string')
    .map((block) => block.replace(/^\n+/, '').trimEnd())
    .filter(Boolean);
  return `${content.join('\n\n')}\n`;
}
