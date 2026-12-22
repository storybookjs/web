import path from 'node:path';
import { expect, test } from 'vitest';
import { readImageSize } from './read-image-size';

const fixture = (name: string) => path.join(__dirname, '__fixtures__', name);

test('reads the dimensions of a file', () => {
  expect(readImageSize(fixture('2x3.png'))).toEqual({ width: 2, height: 3 });
});
test('returns null for a missing file', () => {
  expect(readImageSize(fixture('missing.png'))).toBeNull();
});

test('throws for a file that is not an image', () => {
  expect(() => readImageSize(fixture('not-an-image.png'))).toThrow();
});
