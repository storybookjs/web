import { expect, test } from 'vitest';
import { highlightCode } from './highlight-code';

test('highlights a known language', async () => {
  expect(await highlightCode('const a = 1', 'js')).toContain('<pre');
});
test('renders an unknown language as plain text', async () => {
  const html = await highlightCode('hello world', 'not-a-language');
  expect(html).toContain('<pre');
  expect(html).toContain('hello world');
});
test('renders a missing language as plain text', async () => {
  expect(await highlightCode('hello world')).toContain('hello world');
});
