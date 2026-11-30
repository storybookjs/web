import { expect, test } from 'vitest';
import { markdownHref, markdownUrl, wholeGuideHref } from './urls';

test('chapter, guide and index hrefs map to Markdown', () => {
  expect(markdownHref('/a/react/en/one/')).toBe('/a/react/en/one.md');
  expect(markdownHref('/a/')).toBe('/a.md');
  expect(markdownHref('/')).toBe('/llms.txt');
});

test('hash and query stay after .md', () => {
  expect(markdownHref('/a/react/en/one/#setup')).toBe(
    '/a/react/en/one.md#setup',
  );
  expect(markdownHref('/a/?ref=docs#top')).toBe('/a.md?ref=docs#top');
  expect(markdownHref('/#top')).toBe('/llms.txt#top');
});

test('a whole guide has one Markdown file per framework and language', () => {
  expect(wholeGuideHref('a', 'react', 'en')).toBe('/a/react/en.md');
});

test('Markdown URLs are absolute', () => {
  expect(markdownUrl('/intro-to-storybook/react/en/get-started/')).toBe(
    'https://storybook.js.org/tutorials/intro-to-storybook/react/en/get-started.md',
  );
});
