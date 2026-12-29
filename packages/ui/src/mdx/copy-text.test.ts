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

test('an unchanged line that starts with a marker is taken for a changed line', () => {
  // A known limit of whole-file diffs: their unchanged lines have no prefix
  expect(copyDiffAsResult('list:\n- kept\n+ added\n', 'diff')).toBe(
    'list:\n added\n',
  );
});

test('git diff output is copied as the file it results in', () => {
  const diff = [
    'diff --git a/main.ts b/main.ts',
    'index 1234567..89abcde 100644',
    '--- a/main.ts',
    '+++ b/main.ts',
    '@@ -1,4 +1,4 @@',
    ' const config = {',
    '-  framework: "a",',
    '+  framework: "b",',
    '',
    ' };',
    '',
  ].join('\n');
  expect(copyDiffAsResult(diff, 'diff')).toBe(
    'const config = {\n  framework: "b",\n\n};\n',
  );
});

test('a removed line that looks like a file header stays removed', () => {
  const diff = [
    '--- a/query.sql',
    '+++ b/query.sql',
    '@@ -1,2 +1,2 @@',
    '--- old comment',
    '+-- new comment',
    ' SELECT 1;',
  ].join('\n');
  expect(copyDiffAsResult(diff, 'diff')).toBe('-- new comment\nSELECT 1;');
});

test('a diff with several hunks keeps the lines of each hunk', () => {
  const diff = [
    '--- a/f',
    '+++ b/f',
    '@@ -1 +1 @@',
    '-a',
    '+b',
    '@@ -10,2 +10,1 @@',
    ' c',
    '-d',
    '\\ No newline at end of file',
  ].join('\n');
  expect(copyDiffAsResult(diff, 'diff')).toBe('b\nc');
});
