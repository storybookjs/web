import { expect, test } from 'vitest';
import { absoluteUrl, withBasePath } from './base-path';

test('prefixes a root-relative path', () => {
  expect(withBasePath('/intro-to-storybook/a.png')).toBe(
    '/tutorials/intro-to-storybook/a.png',
  );
});

test('leaves a prefixed path alone', () => {
  expect(withBasePath('/tutorials/a.png')).toBe('/tutorials/a.png');
});

test('leaves absolute URLs, hashes and relative paths alone', () => {
  expect(withBasePath('https://x.dev/a')).toBe('https://x.dev/a');
  expect(withBasePath('#top')).toBe('#top');
  expect(withBasePath('a.png')).toBe('a.png');
});

test('builds absolute URLs', () => {
  expect(absoluteUrl('/intro-to-storybook/')).toBe(
    'https://storybook.js.org/tutorials/intro-to-storybook/',
  );
});
