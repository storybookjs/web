import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, expect, test, vi } from 'vitest';
import { showDrafts } from './drafts';
import { isTranslationUpToDate } from './translation-status';
import {
  type ChapterRef,
  type ContentIndex,
  getChapter,
  getChapters,
  getCounterpart,
  getDefaultChapterCount,
  getDefaultTranslation,
  getFrameworks,
  getGuide,
  getGuideLanguageLinks,
  getGuides,
  getLanguages,
  getNextChapter,
  getTocEntries,
  getTranslations,
  loadContent,
} from './index';

const fixture = (name: string) =>
  fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url));

const root = fixture('content');
const invalidRoot = fixture('invalid');
const unknownLanguageRoot = fixture('unknown-language');
const numericCommitRoot = fixture('numeric-commit');

const index = loadContent(root);

const enOne: ChapterRef = {
  guide: 'alpha',
  framework: 'react',
  language: 'en',
  chapter: 'one',
};
const enTwo: ChapterRef = { ...enOne, chapter: 'two' };
const esOne: ChapterRef = { ...enOne, language: 'es' };
const esThree: ChapterRef = { ...esOne, chapter: 'three' };

const originalContext = process.env.CONTEXT;
afterEach(() => {
  if (originalContext === undefined) delete process.env.CONTEXT;
  else process.env.CONTEXT = originalContext;
});

test('guides are ordered and drafts are optional', () => {
  expect(getGuides(index, { includeDrafts: true }).map((g) => g.slug)).toEqual([
    'beta',
    'alpha',
  ]);
  expect(getGuides(index, { includeDrafts: false }).map((g) => g.slug)).toEqual(
    ['alpha'],
  );
});

test('chapters of draft guides are excluded with them', () => {
  expect(
    getChapters(index, { includeDrafts: false }).every(
      (c) => c.guide === 'alpha',
    ),
  ).toBe(true);
  expect(
    getChapters(index, { includeDrafts: true }).some((c) => c.guide === 'beta'),
  ).toBe(true);
});

test('toc order, skipping chapters a translation lacks', () => {
  expect(
    getTocEntries(index, {
      guide: 'alpha',
      framework: 'react',
      language: 'es',
    }).map((c) => c.chapter),
  ).toEqual(['one', 'three']);
});

test('a file outside toc is a page but is not listed', () => {
  expect(
    getChapter(index, {
      guide: 'alpha',
      framework: 'react',
      language: 'en',
      chapter: 'extra',
    }),
  ).toBeDefined();
  expect(
    getTocEntries(index, {
      guide: 'alpha',
      framework: 'react',
      language: 'en',
    }).map((c) => c.chapter),
  ).toEqual(['one', 'two', 'three']);
});

test('href has the trailing slash', () => {
  expect(getChapter(index, enOne)!.href).toBe('/alpha/react/en/one/');
  expect(getGuide(index, 'alpha')!.href).toBe('/alpha/');
});

test('next chapter follows toc and ends with null', () => {
  expect(getNextChapter(index, esOne)!.chapter).toBe('three');
  expect(getNextChapter(index, esThree)).toBeNull();
});

test('counterpart: same chapter when it exists', () => {
  expect(getCounterpart(index, enOne, { language: 'es' }).href).toBe(
    '/alpha/react/es/one/',
  );
});

test('counterpart: first chapter of the translation when the chapter is missing', () => {
  expect(getCounterpart(index, enTwo, { language: 'es' }).href).toBe(
    '/alpha/react/es/one/',
  );
});

test('counterpart: English first chapter when the framework lacks the language', () => {
  expect(getCounterpart(index, esOne, { framework: 'vue' }).href).toBe(
    '/alpha/vue/en/one/',
  );
});

test('language links prefer the first chapter in React', () => {
  expect(getGuideLanguageLinks(index, 'alpha')).toEqual([
    { language: 'en', href: '/alpha/react/en/one/' },
    { language: 'es', href: '/alpha/react/es/one/' },
    { language: 'fr', href: '/alpha/vue/fr/two/' },
  ]);
});

test('frameworks and languages of a guide', () => {
  expect(getFrameworks(index, 'alpha')).toEqual(['react', 'vue']);
  expect(getLanguages(index, 'alpha')).toEqual(['en', 'es', 'fr']);
});

test('getTranslations lists framework and language pairs that have chapters', () => {
  expect(getTranslations(index, 'alpha')).toEqual([
    { framework: 'react', language: 'en' },
    { framework: 'react', language: 'es' },
    { framework: 'vue', language: 'en' },
    { framework: 'vue', language: 'fr' },
  ]);
  expect(getTranslations(index, 'beta')).toEqual([
    { framework: 'react', language: 'en' },
  ]);
  expect(getTranslations(index, 'missing')).toEqual([]);
});

/** The fixture index without the React chapters of alpha */
const withoutReact: ContentIndex = {
  guides: index.guides,
  chapters: index.chapters.filter(
    (chapter) => !(chapter.guide === 'alpha' && chapter.framework === 'react'),
  ),
};

test('default translation is React in English, else the first translation', () => {
  expect(getDefaultTranslation(index, 'alpha')).toEqual({
    framework: 'react',
    language: 'en',
  });
  expect(getDefaultTranslation(withoutReact, 'alpha')).toEqual({
    framework: 'vue',
    language: 'en',
  });
  expect(getDefaultTranslation(index, 'missing')).toBeUndefined();
});

test('default chapter count is the files of the default translation', () => {
  expect(getDefaultChapterCount(index, 'alpha')).toBe(4);
  expect(getDefaultChapterCount(withoutReact, 'alpha')).toBe(1);
  expect(getDefaultChapterCount(index, 'missing')).toBe(0);
});

test('frontmatter, body and file path are read from the file', () => {
  const guide = getGuide(index, 'alpha')!;
  expect(guide.frontmatter.toc).toEqual(['one', 'two', 'three']);
  expect(guide.frontmatter.heroAnimationName).toBeNull();
  expect(guide.frontmatter.contributors).toEqual([]);
  expect(guide.filePath).toBe('alpha/index.mdx');

  const chapter = getChapter(index, enOne)!;
  expect(chapter.frontmatter).toEqual({
    title: 'One',
    description: 'About One',
    tocTitle: 'First',
    commit: '1234567',
  });
  expect(chapter.body.trim()).toBe('Body of One.');
  expect(chapter.filePath).toBe('alpha/react/en/one.mdx');
});

test('content is read once per root', () => {
  expect(loadContent(root)).toBe(index);
});

test('in development, content is read again after a file under the root changes', async () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'tutorials-content-'));
  fs.cpSync(root, copy, { recursive: true });
  const ref: ChapterRef = {
    guide: 'alpha',
    framework: 'react',
    language: 'en',
    chapter: 'one',
  };
  vi.stubEnv('NODE_ENV', 'development');
  try {
    const first = loadContent(copy);
    expect(loadContent(copy)).toBe(first);

    const file = path.join(copy, 'alpha', 'react', 'en', 'one.mdx');
    fs.writeFileSync(
      file,
      fs
        .readFileSync(file, 'utf8')
        .replace("title: 'One'", "title: 'One, edited'"),
    );

    await vi.waitFor(
      () => {
        expect(getChapter(loadContent(copy), ref)?.frontmatter.title).toBe(
          'One, edited',
        );
      },
      { timeout: 2000 },
    );
  } finally {
    vi.unstubAllEnvs();
  }
});

test('translation status', () => {
  expect(
    isTranslationUpToDate({
      guide: 'ai-ready-design-systems',
      framework: 'universal',
      language: 'en',
    }),
  ).toBe(true);
  expect(
    isTranslationUpToDate({
      guide: 'intro-to-storybook',
      framework: 'react',
      language: 'de',
    }),
  ).toBe(false);
  expect(
    isTranslationUpToDate({
      guide: 'nope',
      framework: 'react',
      language: 'en',
    }),
  ).toBeUndefined();
});

test('drafts show everywhere but production', () => {
  process.env.CONTEXT = 'production';
  expect(showDrafts()).toBe(false);
  process.env.CONTEXT = 'deploy-preview';
  expect(showDrafts()).toBe(true);
  delete process.env.CONTEXT;
  expect(showDrafts()).toBe(true);
});

test('invalid frontmatter names the file and the key', () => {
  expect(() => loadContent(invalidRoot)).toThrow(
    /alpha\/react\/en\/one\.mdx[\s\S]*title/,
  );
  expect(() => loadContent(invalidRoot)).toThrow(/titel/);
});

test('a commit that YAML reads as a number is rejected, naming the file', () => {
  expect(() => loadContent(numericCommitRoot)).toThrow(
    /alpha\/react\/en\/one\.mdx[\s\S]*commit: Expected string, received number/,
  );
});

test('a chapter with both a commit and a branch is rejected, naming the file', () => {
  expect(() => loadContent(fixture('commit-and-branch'))).toThrow(
    /alpha\/react\/en\/one\.mdx[\s\S]*branch: .*either a commit or a branch/,
  );
});

test('an unknown language directory is rejected', () => {
  expect(() => loadContent(unknownLanguageRoot)).toThrow(/alpha\/react\/xx/);
});
