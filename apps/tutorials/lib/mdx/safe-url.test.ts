/* eslint-disable no-script-url -- script URLs are what these tests reject */
import { expect, test } from 'vitest';
import { isSafeUrl } from './safe-url';

test.each([
  'https://storybook.js.org/docs/',
  'http://example.com',
  'HTTPS://example.com',
  'mailto:hello@example.com',
  '/intro-to-storybook/react/en/get-started/',
  '//example.com/a.png',
  'two',
  './two/?a=b:c',
  '../a.png',
  '#setup',
  '?ref=x',
  '',
])('%j is safe', (url) => {
  expect(isSafeUrl(url)).toBe(true);
});

test.each([
  'javascript:alert(1)',
  'JavaScript:alert(1)',
  ' javascript:alert(1)',
  '\tjavascript:alert(1)',
  '\u0000javascript:alert(1)',
  'java\nscript:alert(1)',
  'data:text/html,<b>x</b>',
  'DATA:image/png;base64,AAAA',
  'vbscript:msgbox',
  '  VBScript:msgbox',
  'file:///etc/passwd',
  'ftp://example.com',
])('%j is not safe', (url) => {
  expect(isSafeUrl(url)).toBe(false);
});
