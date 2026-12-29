import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { z } from 'zod';
import { isLocale, type Locale } from '../i18n/locales';
import {
  type ChapterFrontmatter,
  chapterFrontmatterSchema,
  type GuideFrontmatter,
  guideFrontmatterSchema,
} from './schema';
import { type ContentWatch, watchContent } from './watch';

export type { ChapterFrontmatter, GuideFrontmatter } from './schema';

export interface ChapterRef {
  guide: string;
  framework: string;
  language: Locale;
  chapter: string;
}

export interface Chapter extends ChapterRef {
  /** Path under the base path, e.g. '/intro-to-storybook/react/en/get-started/' */
  href: string;
  frontmatter: ChapterFrontmatter;
  /** MDX without frontmatter */
  body: string;
  /** Relative to the content root */
  filePath: string;
}

export interface Guide {
  slug: string;
  /** Path under the base path, e.g. '/intro-to-storybook/' */
  href: string;
  frontmatter: GuideFrontmatter;
  /** MDX without frontmatter */
  body: string;
  /** Relative to the content root */
  filePath: string;
}

/**
 * Every guide and chapter of a content tree. Guides are sorted by `order`;
 * chapters by guide, framework, language and table-of-contents position.
 */
export interface ContentIndex {
  guides: Guide[];
  chapters: Chapter[];
}

const defaultLanguage: Locale = 'en';
const defaultFramework = 'react';
/** Frameworks by popularity; any others follow alphabetically */
const frameworkOrder = ['react', 'react-native', 'vue', 'angular', 'svelte'];

/** The content tree the app serves */
export function contentRoot(): string {
  return path.join(process.cwd(), 'content');
}

interface CachedContent {
  index: ContentIndex;
  /** The watch and version the tree was read at, in development */
  watch?: ContentWatch;
  version?: number;
}

const cache = new Map<string, CachedContent>();

/**
 * Reads and validates the content tree: `<guide>/index.mdx` for each guide and
 * `<guide>/<framework>/<language>/<chapter>.mdx` for each chapter. Throws,
 * naming the file, on invalid frontmatter or an unexpected file or directory.
 *
 * The tree is read once per root. In development it is read again after any
 * file under the root changes, so edits show on the next render.
 *
 * @param rootDir - Defaults to {@link contentRoot}
 */
export function loadContent(rootDir = contentRoot()): ContentIndex {
  const root = path.resolve(rootDir);
  const cached = cache.get(root);

  if (process.env.NODE_ENV !== 'development') {
    if (cached) return cached.index;
    const index = readContent(root);
    cache.set(root, { index });
    return index;
  }

  const watch = watchContent(root);
  if (watch && cached?.watch === watch && cached.version === watch.version) {
    return cached.index;
  }
  const version = watch?.version;
  const index = readContent(root);
  cache.set(root, { index, watch, version });
  return index;
}

/** Guides by `order`, without drafts unless `includeDrafts` is set */
export function getGuides(
  index: ContentIndex,
  { includeDrafts }: { includeDrafts: boolean },
): Guide[] {
  return includeDrafts
    ? index.guides
    : index.guides.filter((guide) => !guide.frontmatter.draft);
}

export function getGuide(index: ContentIndex, slug: string): Guide | undefined {
  return index.guides.find((guide) => guide.slug === slug);
}

/** Every chapter, without those of draft guides unless `includeDrafts` is set */
export function getChapters(
  index: ContentIndex,
  opts: { includeDrafts: boolean },
): Chapter[] {
  const guides = new Set(getGuides(index, opts).map((guide) => guide.slug));
  return index.chapters.filter((chapter) => guides.has(chapter.guide));
}

export function getChapter(
  index: ContentIndex,
  ref: ChapterRef,
): Chapter | undefined {
  return index.chapters.find(
    (chapter) =>
      chapter.guide === ref.guide &&
      chapter.framework === ref.framework &&
      chapter.language === ref.language &&
      chapter.chapter === ref.chapter,
  );
}

/**
 * The chapters of a translation listed in the guide's `toc`, in that order.
 * Entries the translation has no file for are skipped.
 */
export function getTocEntries(
  index: ContentIndex,
  ref: Omit<ChapterRef, 'chapter'>,
): Chapter[] {
  const toc = getGuide(index, ref.guide)?.frontmatter.toc ?? [];
  return toc.flatMap((chapter) => getChapter(index, { ...ref, chapter }) ?? []);
}

/** The chapter after `ref` in its translation's table of contents */
export function getNextChapter(
  index: ContentIndex,
  ref: ChapterRef,
): Chapter | null {
  const entries = getTocEntries(index, ref);
  const position = entries.findIndex((entry) => entry.chapter === ref.chapter);
  if (position === -1) return null;
  return entries[position + 1] ?? null;
}

/** Frameworks the guide has chapters in, by popularity */
export function getFrameworks(index: ContentIndex, guide: string): string[] {
  return unique(
    chaptersOf(index, guide).map((chapter) => chapter.framework),
  ).sort(compareFrameworks);
}

/** Languages the guide has chapters in, in any framework, sorted by code */
export function getLanguages(index: ContentIndex, guide: string): Locale[] {
  return unique(
    chaptersOf(index, guide).map((chapter) => chapter.language),
  ).sort(compareCodes);
}

/**
 * The framework and language pairs the guide has chapters in: frameworks by
 * popularity, each framework's languages by code
 */
export function getTranslations(
  index: ContentIndex,
  guide: string,
): { framework: string; language: Locale }[] {
  const chapters = chaptersOf(index, guide);
  return getFrameworks(index, guide).flatMap((framework) =>
    unique(
      chapters
        .filter((chapter) => chapter.framework === framework)
        .map((chapter) => chapter.language),
    )
      .sort(compareCodes)
      .map((language) => ({ framework, language })),
  );
}

/**
 * Where a reader of `ref` lands on switching to another framework or
 * language: the same chapter there, else the first `toc` chapter of that
 * translation, else the first English chapter of that framework.
 */
export function getCounterpart(
  index: ContentIndex,
  ref: ChapterRef,
  target: { framework?: string; language?: Locale },
): Chapter {
  const framework = target.framework ?? ref.framework;
  const language = target.language ?? ref.language;
  const counterpart =
    getChapter(index, {
      guide: ref.guide,
      framework,
      language,
      chapter: ref.chapter,
    }) ??
    getTocEntries(index, { guide: ref.guide, framework, language })[0] ??
    getTocEntries(index, {
      guide: ref.guide,
      framework,
      language: defaultLanguage,
    })[0];
  if (!counterpart) {
    throw new Error(
      `No counterpart of ${ref.guide}/${ref.framework}/${ref.language}/${ref.chapter} in ${framework}/${language}: ${ref.guide}/${framework}/${defaultLanguage} has no chapters listed in toc`,
    );
  }
  return counterpart;
}

/**
 * The page each language of a guide starts at: the guide's first `toc`
 * chapter in React, else that chapter in another framework, else the
 * language's first page.
 */
export function getGuideLanguageLinks(
  index: ContentIndex,
  guide: string,
): { language: Locale; href: string }[] {
  const firstChapter = getGuide(index, guide)?.frontmatter.toc[0];
  const chapters = chaptersOf(index, guide);
  return getLanguages(index, guide).map((language) => {
    const pages = chapters.filter((chapter) => chapter.language === language);
    const firstChapterPages = pages.filter(
      (page) => page.chapter === firstChapter,
    );
    const preferred =
      firstChapterPages.find((page) => page.framework === defaultFramework) ??
      firstChapterPages[0] ??
      pages[0];
    return { language, href: preferred.href };
  });
}

/**
 * The translation that stands for a guide where one must be chosen, such as
 * its table of contents on the guide page: React in English when the guide
 * has it, else its first translation. `undefined` when it has no chapters.
 */
export function getDefaultTranslation(
  index: ContentIndex,
  guide: string,
): { framework: string; language: Locale } | undefined {
  const translations = getTranslations(index, guide);
  return (
    translations.find(
      ({ framework, language }) =>
        framework === defaultFramework && language === defaultLanguage,
    ) ?? translations[0]
  );
}

/** Number of chapter files in the guide's default translation, listed in `toc` or not */
export function getDefaultChapterCount(
  index: ContentIndex,
  guide: string,
): number {
  const translation = getDefaultTranslation(index, guide);
  if (!translation) return 0;
  return chaptersOf(index, guide).filter(
    (chapter) =>
      chapter.framework === translation.framework &&
      chapter.language === translation.language,
  ).length;
}

function chaptersOf(index: ContentIndex, guide: string): Chapter[] {
  return index.chapters.filter((chapter) => chapter.guide === guide);
}

function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

function compareCodes(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function compareFrameworks(a: string, b: string): number {
  const rank = (framework: string) => {
    const position = frameworkOrder.indexOf(framework);
    return position === -1 ? frameworkOrder.length : position;
  };
  return rank(a) - rank(b) || compareCodes(a, b);
}

function readContent(root: string): ContentIndex {
  const guides: Guide[] = [];
  const chapters: Chapter[] = [];

  for (const guideEntry of readDir(root, '')) {
    const slug = guideEntry.name;
    expectDirectory(guideEntry, slug);

    let hasIndex = false;
    for (const entry of readDir(root, slug)) {
      const entryPath = `${slug}/${entry.name}`;
      if (entry.name === 'index.mdx' && entry.isFile()) {
        hasIndex = true;
        continue;
      }
      expectDirectory(entry, entryPath);
      chapters.push(...readFramework(root, slug, entry.name));
    }
    if (!hasIndex) throw new Error(`Guide ${slug} has no index.mdx`);

    const filePath = `${slug}/index.mdx`;
    const { frontmatter, body } = readMdx(
      root,
      filePath,
      guideFrontmatterSchema,
    );
    guides.push({ slug, href: `/${slug}/`, frontmatter, body, filePath });
  }

  guides.sort(
    (a, b) =>
      a.frontmatter.order - b.frontmatter.order || compareCodes(a.slug, b.slug),
  );

  const guideRank = new Map(
    guides.map((guide, position) => [guide.slug, position]),
  );
  const tocRank = new Map(
    guides.map((guide) => [guide.slug, guide.frontmatter.toc]),
  );
  // Chapters outside `toc` follow the listed ones, alphabetically
  const tocPosition = (chapter: Chapter) => {
    const position = tocRank.get(chapter.guide)!.indexOf(chapter.chapter);
    return position === -1 ? Number.MAX_SAFE_INTEGER : position;
  };
  chapters.sort(
    (a, b) =>
      guideRank.get(a.guide)! - guideRank.get(b.guide)! ||
      compareFrameworks(a.framework, b.framework) ||
      compareCodes(a.language, b.language) ||
      tocPosition(a) - tocPosition(b) ||
      compareCodes(a.chapter, b.chapter),
  );

  return { guides, chapters };
}

function readFramework(
  root: string,
  guide: string,
  framework: string,
): Chapter[] {
  const chapters: Chapter[] = [];
  for (const languageEntry of readDir(root, `${guide}/${framework}`)) {
    const languagePath = `${guide}/${framework}/${languageEntry.name}`;
    expectDirectory(languageEntry, languagePath);
    const language = languageEntry.name;
    if (!isLocale(language)) {
      throw new Error(
        `Unknown language directory ${languagePath}: ${language} is not a supported locale`,
      );
    }

    for (const chapterEntry of readDir(root, languagePath)) {
      const filePath = `${languagePath}/${chapterEntry.name}`;
      if (!chapterEntry.isFile() || !chapterEntry.name.endsWith('.mdx')) {
        throw new Error(
          `Unexpected entry in content: ${filePath} (chapters are .mdx files)`,
        );
      }
      const chapter = chapterEntry.name.slice(0, -'.mdx'.length);
      const { frontmatter, body } = readMdx(
        root,
        filePath,
        chapterFrontmatterSchema,
      );
      chapters.push({
        guide,
        framework,
        language,
        chapter,
        href: `/${guide}/${framework}/${language}/${chapter}/`,
        frontmatter,
        body,
        filePath,
      });
    }
  }
  return chapters;
}

/** Entries of a directory under the root, by name, without hidden files */
function readDir(root: string, relativePath: string): fs.Dirent[] {
  return fs
    .readdirSync(path.join(root, relativePath), { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.'))
    .sort((a, b) => compareCodes(a.name, b.name));
}

function expectDirectory(entry: fs.Dirent, relativePath: string): void {
  if (!entry.isDirectory()) {
    throw new Error(`Unexpected file in content: ${relativePath}`);
  }
}

function readMdx<Schema extends z.ZodTypeAny>(
  root: string,
  filePath: string,
  schema: Schema,
): { frontmatter: z.output<Schema>; body: string } {
  const source = fs.readFileSync(path.join(root, filePath), 'utf8');
  let parsed: matter.GrayMatterFile<string>;
  try {
    parsed = matter(source);
  } catch (error) {
    throw new Error(
      `Cannot parse frontmatter of ${filePath}: ${(error as Error).message}`,
    );
  }

  const result = schema.safeParse(parsed.data);
  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) =>
        `  - ${issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''}${issue.message}`,
    );
    throw new Error(
      `Invalid frontmatter in ${filePath}:\n${issues.join('\n')}`,
    );
  }
  return { frontmatter: result.data, body: parsed.content };
}
