import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { type ChapterRef, getChapter, getGuide, loadContent } from './content';
import { chapterMetadata, guideMetadata } from './metadata';

const fixtureIndex = loadContent(
  fileURLToPath(new URL('./content/__fixtures__/content', import.meta.url)),
);

test('guide metadata', () => {
  const m = guideMetadata(getGuide(fixtureIndex, 'alpha')!);
  expect(m.alternates?.canonical).toBe(
    'https://storybook.js.org/tutorials/alpha/',
  );
  expect(m.openGraph?.images).toEqual([
    'https://storybook.js.org/tutorials/alpha/opengraph-cover.jpg',
  ]);
});

test('guide metadata links the guide overview Markdown', () => {
  const m = guideMetadata(getGuide(fixtureIndex, 'alpha')!);
  expect(m.alternates?.types).toEqual({
    'text/markdown': 'https://storybook.js.org/tutorials/alpha.md',
  });
});

test('guide metadata carries the guide title and description to every tag set', () => {
  const m = guideMetadata(getGuide(fixtureIndex, 'alpha')!);
  expect(m.title).toBe('alpha guide');
  expect(m.description).toBe('The alpha guide');
  expect(m.openGraph).toMatchObject({
    title: 'alpha guide',
    description: 'The alpha guide',
    url: 'https://storybook.js.org/tutorials/alpha/',
  });
  expect(m.twitter).toEqual({
    card: 'summary_large_image',
    title: 'alpha guide',
    description: 'The alpha guide',
    images: ['https://storybook.js.org/tutorials/alpha/opengraph-cover.jpg'],
  });
});

const enOne: ChapterRef = {
  guide: 'alpha',
  framework: 'react',
  language: 'en',
  chapter: 'one',
};

test('chapter metadata lists the languages the chapter exists in', () => {
  const m = chapterMetadata(fixtureIndex, getChapter(fixtureIndex, enOne)!);
  expect(m.alternates?.canonical).toBe(
    'https://storybook.js.org/tutorials/alpha/react/en/one/',
  );
  expect(m.alternates?.languages).toEqual({
    en: 'https://storybook.js.org/tutorials/alpha/react/en/one/',
    es: 'https://storybook.js.org/tutorials/alpha/react/es/one/',
    'x-default': 'https://storybook.js.org/tutorials/alpha/react/en/one/',
  });
});

test('chapter metadata links the chapter Markdown', () => {
  const m = chapterMetadata(fixtureIndex, getChapter(fixtureIndex, enOne)!);
  expect(m.alternates?.types).toEqual({
    'text/markdown': 'https://storybook.js.org/tutorials/alpha/react/en/one.md',
  });
});

test('a chapter with no English version has no x-default', () => {
  const m = chapterMetadata(
    fixtureIndex,
    getChapter(fixtureIndex, {
      guide: 'alpha',
      framework: 'vue',
      language: 'fr',
      chapter: 'two',
    })!,
  );
  expect(m.alternates?.canonical).toBe(
    'https://storybook.js.org/tutorials/alpha/vue/fr/two/',
  );
  expect(m.alternates?.languages).toEqual({
    fr: 'https://storybook.js.org/tutorials/alpha/vue/fr/two/',
  });
});

test('chapter metadata carries the chapter title and description, with the guide image', () => {
  const m = chapterMetadata(
    fixtureIndex,
    getChapter(fixtureIndex, { ...enOne, language: 'es' })!,
  );
  const url = 'https://storybook.js.org/tutorials/alpha/react/es/one/';
  const image = 'https://storybook.js.org/tutorials/alpha/opengraph-cover.jpg';
  expect(m.title).toBe('Uno');
  expect(m.description).toBe('About Uno');
  expect(m.openGraph).toMatchObject({
    title: 'Uno',
    description: 'About Uno',
    url,
    images: [image],
  });
  expect(m.twitter).toEqual({
    card: 'summary_large_image',
    title: 'Uno',
    description: 'About Uno',
    images: [image],
  });
});
