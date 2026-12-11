import { expect, test } from 'vitest';
import {
  markdownRoute,
  prefersMarkdown,
  publicMarkdownPath,
} from './negotiation';

test('a request prefers Markdown when it accepts Markdown and not HTML', () => {
  expect(prefersMarkdown('text/markdown')).toBe(true);
  expect(prefersMarkdown('Text/Markdown, text/plain;q=0.5')).toBe(true);
  expect(prefersMarkdown('text/markdown, text/html')).toBe(false);
  expect(prefersMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(
    false,
  );
  expect(prefersMarkdown('*/*')).toBe(false);
  expect(prefersMarkdown(null)).toBe(false);
});

test('the index, guide and chapter pages have a Markdown route', () => {
  expect(markdownRoute('/')).toBe('/llms.txt');
  expect(markdownRoute('/intro-to-storybook/')).toBe(
    '/markdown/intro-to-storybook',
  );
  expect(markdownRoute('/intro-to-storybook')).toBe(
    '/markdown/intro-to-storybook',
  );
  expect(markdownRoute('/intro-to-storybook/react/en/get-started/')).toBe(
    '/markdown/intro-to-storybook/react/en/get-started',
  );
});

test('other paths have no Markdown route', () => {
  expect(markdownRoute('/intro-to-storybook/react/')).toBeNull();
  expect(markdownRoute('/intro-to-storybook/react/en/')).toBeNull();
  expect(markdownRoute('/intro-to-storybook.md')).toBeNull();
  expect(markdownRoute('/llms.txt')).toBeNull();
  expect(markdownRoute('/intro-to-storybook/task-states.png')).toBeNull();
  expect(markdownRoute('/markdown/')).toBeNull();
  expect(markdownRoute('/a/b/c/d/e/')).toBeNull();
});

test('an internal Markdown route maps to its public .md path', () => {
  expect(publicMarkdownPath('/markdown/intro-to-storybook/')).toBe(
    '/intro-to-storybook.md',
  );
  expect(publicMarkdownPath('/markdown/intro-to-storybook/react/en')).toBe(
    '/intro-to-storybook/react/en.md',
  );
  expect(
    publicMarkdownPath('/markdown/intro-to-storybook/react/en/get-started/'),
  ).toBe('/intro-to-storybook/react/en/get-started.md');
  expect(publicMarkdownPath('/markdown/')).toBeNull();
  expect(publicMarkdownPath('/intro-to-storybook/')).toBeNull();
});
