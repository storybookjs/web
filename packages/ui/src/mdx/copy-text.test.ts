import { expect, test } from 'vitest';
import { getCopyText } from './copy-text';

test('leaves non-diff code unchanged', () => {
  expect(getCopyText('+ a\n- b\n', 'js')).toBe('+ a\n- b\n');
});
test('diff: omits removed lines and drops the + marker', () => {
  expect(
    getCopyText('const a = 1;\n-const b = 2;\n+const b = 3;\n', 'diff'),
  ).toBe('const a = 1;\nconst b = 3;\n');
});
test('diff: handles CRLF line endings', () => {
  expect(getCopyText('a\r\n-b\r\n+c\r\n', 'diff')).toBe('a\r\nc\r\n');
});
test('no language behaves like non-diff', () => {
  expect(getCopyText('-x', undefined)).toBe('-x');
  expect(getCopyText('-x', null)).toBe('-x');
});
