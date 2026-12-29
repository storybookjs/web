import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, test, vi } from 'vitest';
import { watchContent } from './watch';

function tempTree(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tutorials-watch-'));
  fs.mkdirSync(path.join(root, 'guide', 'react', 'en'), { recursive: true });
  return root;
}

test('one watch per content root', () => {
  const root = tempTree();
  expect(watchContent(root)).toBeDefined();
  expect(watchContent(root)).toBe(watchContent(root));
});

test('a change anywhere in the tree raises the version and notifies once per burst', async () => {
  const root = tempTree();
  const watch = watchContent(root);
  if (!watch) throw new Error('Expected recursive watching on this platform');
  const listener = vi.fn();
  watch.subscribe(listener);
  const before = watch.version;

  const file = path.join(root, 'guide', 'react', 'en', 'one.mdx');
  fs.writeFileSync(file, 'One');
  fs.writeFileSync(file, 'One, edited');

  await vi.waitFor(
    () => {
      expect(listener).toHaveBeenCalledTimes(1);
    },
    {
      timeout: 2000,
    },
  );
  expect(watch.version).toBeGreaterThan(before);
  await new Promise((resolve) => {
    setTimeout(resolve, 300);
  });
  expect(listener).toHaveBeenCalledTimes(1);
});

test('an unsubscribed listener is not notified', async () => {
  const root = tempTree();
  const watch = watchContent(root);
  if (!watch) throw new Error('Expected recursive watching on this platform');
  const kept = vi.fn();
  const dropped = vi.fn();
  watch.subscribe(kept);
  const unsubscribe = watch.subscribe(dropped);
  unsubscribe();

  fs.writeFileSync(path.join(root, 'guide', 'index.mdx'), 'Guide');

  await vi.waitFor(
    () => {
      expect(kept).toHaveBeenCalled();
    },
    { timeout: 2000 },
  );
  expect(dropped).not.toHaveBeenCalled();
});
