import { expect, test } from 'vitest';
import { getFrameworkLogo, getFrameworkName } from './frameworks';

test('framework names', () => {
  expect(getFrameworkName('react-native')).toBe('React Native');
  expect(getFrameworkName('html')).toBe('HTML');
  expect(getFrameworkName('web-components')).toBe('Web Components');
  expect(getFrameworkName('svelte')).toBe('Svelte');
  expect(getFrameworkName('universal')).toBe('All frameworks');
});

test('framework logos', () => {
  expect(getFrameworkLogo('react-native')).toBe(
    '/frameworks/logo-react-native.svg',
  );
  expect(getFrameworkLogo('universal')).toBe(
    '/frameworks/logo-universal.svg',
  );
});
