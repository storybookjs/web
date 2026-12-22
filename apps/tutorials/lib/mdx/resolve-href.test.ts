import { expect, test } from 'vitest';
import { resolveHref } from './resolve-href';

test('adds the trailing slash and keeps the hash', () => {
  expect(resolveHref('/intro-to-storybook/react/en/get-started#setup')).toEqual(
    {
      href: '/intro-to-storybook/react/en/get-started/#setup',
      internal: true,
    },
  );
});

test('keeps an existing trailing slash', () => {
  expect(resolveHref('/intro-to-storybook/react/en/get-started/')).toEqual({
    href: '/intro-to-storybook/react/en/get-started/',
    internal: true,
  });
});

test('adds the trailing slash before a query', () => {
  expect(resolveHref('/intro-to-storybook?ref=docs#top')).toEqual({
    href: '/intro-to-storybook/?ref=docs#top',
    internal: true,
  });
});

test('files, external links and hashes are not internal', () => {
  expect(resolveHref('/intro-to-storybook/a.png').internal).toBe(false);
  expect(resolveHref('https://storybook.js.org/docs').internal).toBe(false);
  expect(resolveHref('#top')).toEqual({ href: '#top', internal: false });
});

test('protocol-relative and relative links are not internal', () => {
  expect(resolveHref('//cdn.example.com/x')).toEqual({
    href: '//cdn.example.com/x',
    internal: false,
  });
  expect(resolveHref('get-started')).toEqual({
    href: 'get-started',
    internal: false,
  });
});
