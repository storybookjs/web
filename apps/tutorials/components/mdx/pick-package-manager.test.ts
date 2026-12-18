import { expect, test } from 'vitest';
import { pickPackageManager } from './pick-package-manager';

test('keeps a preference the group offers', () => {
  expect(pickPackageManager(['npm', 'pnpm', 'yarn'], 'yarn')).toBe('yarn');
});

test('falls back to no filter when the group lacks it', () => {
  expect(pickPackageManager(['npm', 'yarn'], 'pnpm')).toBeNull();
});

test('no saved preference means no filter', () => {
  expect(pickPackageManager(['npm'], null)).toBeNull();
});
