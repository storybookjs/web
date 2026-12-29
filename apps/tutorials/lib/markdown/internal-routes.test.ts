import { expect, test } from 'vitest';
import { publicMarkdownPath } from './internal-routes';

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
