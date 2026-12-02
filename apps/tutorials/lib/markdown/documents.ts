import type {
  Blockquote,
  Heading,
  Link,
  List,
  ListItem,
  Paragraph,
  PhrasingContent,
  RootContent,
  Text,
} from 'mdast';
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
import { mdxToMarkdown, toMarkdown } from './convert';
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
    heading(1, chapter.frontmatter.title),
    paragraph(text(chapter.frontmatter.description)),
    quote(
      text(
        `Chapter of ${guide.frontmatter.title} (${translationName(chapter)}). `,
      ),
      link(absoluteUrl(chapter.href), 'Web page'),
      text(' · '),
      link(wholeGuideUrl(guide.slug, chapter), 'Whole guide as Markdown'),
    ),
    mdxToMarkdown(chapter.body),
    next &&
      paragraph(
        text('Next chapter: '),
        link(markdownUrl(next.href), next.frontmatter.title),
      ),
  ]);
}

/**
 * The Markdown of a guide's page: its description and overview, its text, a
 * link to the whole guide's Markdown in each translation, and its table of
 * contents in the default translation.
 */
export function guideMarkdown(index: ContentIndex, guide: Guide): string {
  const translations = getTranslations(index, guide.slug);
  const toc = tocOf(index, guide.slug, translations);
  return document([
    heading(1, guide.frontmatter.title),
    paragraph(text(guide.frontmatter.heroDescription)),
    heading(2, 'Overview'),
    paragraph(text(guide.frontmatter.overview)),
    mdxToMarkdown(guide.body),
    translations.length > 0 && heading(2, 'Whole guide in available languages'),
    list(
      false,
      translations.map((translation) => [
        link(
          wholeGuideUrl(guide.slug, translation),
          translationName(translation),
        ),
      ]),
    ),
    toc.length > 0 && heading(2, 'Individual chapters'),
    toc.length > 0 &&
      paragraph(
        text(
          'Adjust translation in the URL based on the available options listed above.',
        ),
      ),
    list(
      true,
      toc.map((chapter) => [
        link(markdownUrl(chapter.href), chapter.frontmatter.title),
        text(`: ${chapter.frontmatter.description}`),
      ]),
    ),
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
    heading(1, guide.frontmatter.title),
    quote(
      text(`${translationName(ref)}: every chapter in one document. `),
      link(absoluteUrl(guide.href), 'Web page'),
      text(' · '),
      link(markdownUrl(guide.href), 'Guide overview as Markdown'),
    ),
    paragraph(text(guide.frontmatter.overview)),
    ...getTocEntries(index, ref).flatMap((chapter) => [
      heading(2, chapter.frontmatter.title),
      paragraph(text(chapter.frontmatter.description)),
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
    heading(1, site.title),
    quote(text(site.description)),
    paragraph(
      text(
        'Every tutorial page is also available as Markdown. Each guide below lists its overview, the whole guide in one document for each framework and language, and its chapters (in React and English where the guide has them).',
      ),
    ),
    ...getGuides(index, options).flatMap((guide) => {
      const translations = getTranslations(index, guide.slug);
      return [
        heading(2, guide.frontmatter.title),
        list(false, [
          [
            link(markdownUrl(guide.href), 'Overview'),
            text(`: ${guide.frontmatter.description}`),
          ],
          ...translations.map((translation) => [
            link(
              wholeGuideUrl(guide.slug, translation),
              `Whole guide: ${translationName(translation)}`,
            ),
            text(': every chapter in one document'),
          ]),
          ...tocOf(index, guide.slug, translations).map((chapter) => [
            link(markdownUrl(chapter.href), chapter.frontmatter.title),
            text(`: ${chapter.frontmatter.description}`),
          ]),
        ]),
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

const text = (value: string): Text => ({ type: 'text', value });

const paragraph = (...children: PhrasingContent[]): Paragraph => ({
  type: 'paragraph',
  children,
});

const heading = (depth: Heading['depth'], value: string): Heading => ({
  type: 'heading',
  depth,
  children: [text(value)],
});

const link = (url: string, value: string): Link => ({
  type: 'link',
  url,
  children: [text(value)],
});

const quote = (...children: PhrasingContent[]): Blockquote => ({
  type: 'blockquote',
  children: [paragraph(...children)],
});

/** A tight list with one paragraph per item, or nothing without items */
const list = (ordered: boolean, items: PhrasingContent[][]): List | null =>
  items.length === 0
    ? null
    : {
        type: 'list',
        ordered,
        spread: false,
        children: items.map(
          (children): ListItem => ({
            type: 'listItem',
            spread: false,
            children: [paragraph(...children)],
          }),
        ),
      };

/**
 * Blocks as one Markdown document: separated by a blank line, without empty
 * blocks, ending with one newline. A string is Markdown already; a node is
 * written as Markdown, so text in it reads as the text it is.
 */
function document(blocks: (RootContent | string | false | null)[]): string {
  const content = blocks
    .filter((block) => block !== false && block !== null)
    .map((block) => (typeof block === 'string' ? block : toMarkdown([block])))
    .map((block) => block.replace(/^\n+/, '').trimEnd())
    .filter(Boolean);
  return `${content.join('\n\n')}\n`;
}
