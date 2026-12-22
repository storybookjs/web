import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { loadContent } from './content';
import { getSitemapUrls } from './sitemap';

const fixtureIndex = loadContent(
  fileURLToPath(new URL('./content/__fixtures__/content', import.meta.url)),
);

test('sitemap lists the index, guides and chapters, without drafts', () => {
  const urls = getSitemapUrls(fixtureIndex, { includeDrafts: false });
  expect(urls).toContain('https://storybook.js.org/tutorials/');
  expect(urls).toContain('https://storybook.js.org/tutorials/alpha/');
  expect(urls).toContain(
    'https://storybook.js.org/tutorials/alpha/react/es/three/',
  );
  expect(urls.some((u) => u.includes('/beta/'))).toBe(false);
});

test('sitemap lists every page of draft guides when asked to', () => {
  const urls = getSitemapUrls(fixtureIndex, { includeDrafts: true });
  expect(urls).toContain('https://storybook.js.org/tutorials/beta/');
  expect(urls).toContain(
    'https://storybook.js.org/tutorials/beta/react/en/one/',
  );
  // The index, two guides and nine chapters, each once
  expect(urls).toHaveLength(12);
  expect(new Set(urls).size).toBe(urls.length);
});
