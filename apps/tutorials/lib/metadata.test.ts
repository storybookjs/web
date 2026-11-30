import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { getGuide, loadContent } from './content';
import { guideMetadata } from './metadata';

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
