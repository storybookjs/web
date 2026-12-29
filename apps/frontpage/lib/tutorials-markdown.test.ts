import { describe, expect, it } from 'vitest';
import { tutorialsMarkdownPath } from './tutorials-markdown';

describe('tutorialsMarkdownPath', () => {
  it('answers the index with llms.txt', () => {
    expect(tutorialsMarkdownPath('/tutorials')).toBe('/tutorials/llms.txt');
    expect(tutorialsMarkdownPath('/tutorials/')).toBe('/tutorials/llms.txt');
  });

  it('maps a guide page to its .md URL', () => {
    expect(tutorialsMarkdownPath('/tutorials/intro-to-storybook/')).toBe(
      '/tutorials/intro-to-storybook.md',
    );
    expect(tutorialsMarkdownPath('/tutorials/intro-to-storybook')).toBe(
      '/tutorials/intro-to-storybook.md',
    );
  });

  it('maps a chapter page to its .md URL', () => {
    expect(
      tutorialsMarkdownPath(
        '/tutorials/intro-to-storybook/react/zh-CN/get-started/',
      ),
    ).toBe('/tutorials/intro-to-storybook/react/zh-CN/get-started.md');
  });

  it.each([
    '/tutorials/intro-to-storybook/react/',
    '/tutorials/intro-to-storybook/react/en/',
    '/tutorials/intro-to-storybook/react/en/get-started/extra/',
    '/tutorials/intro-to-storybook/react/en/get-started.md',
    '/tutorials/intro-to-storybook/task-states.png',
    '/tutorials/llms.txt',
    '/tutorials/markdown/',
    '/tutorials/sitemap/sitemap-0.xml',
    '/tutorialsx/',
    '/docs/get-started/',
    '/',
  ])('returns null for %s', (pathname) => {
    expect(tutorialsMarkdownPath(pathname)).toBeNull();
  });
});
