import { expect, test } from 'vitest';
import { copyDiffAsResult } from './copy-text';

test('code in another language is copied as written', () => {
  expect(copyDiffAsResult('+ a\n- b\n', 'js')).toBe('+ a\n- b\n');
});

test('a diff is copied as the file it results in', () => {
  expect(
    copyDiffAsResult('const a = 1;\n-const b = 2;\n+const b = 3;\n', 'diff'),
  ).toBe('const a = 1;\nconst b = 3;\n');
});

test('a diff keeps its line endings', () => {
  expect(copyDiffAsResult('a\r\n-b\r\n+c\r\n', 'diff')).toBe('a\r\nc\r\n');
});

test('code without a language is copied as written', () => {
  expect(copyDiffAsResult('-x', undefined)).toBe('-x');
});
