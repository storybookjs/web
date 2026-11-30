import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
  PHASE_PRODUCTION_SERVER,
} from 'next/constants';
import { expect, test } from 'vitest';
import nextConfig from './next.config.mjs';

const nextDefaultExtensions = ['tsx', 'ts', 'jsx', 'js'];

test('dev-only route files (`route.dev.ts`) are routes in the development server only', () => {
  expect(nextConfig(PHASE_DEVELOPMENT_SERVER).pageExtensions).toEqual([
    ...nextDefaultExtensions,
    'dev.ts',
  ]);
  for (const phase of [PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER]) {
    expect(nextConfig(phase).pageExtensions).toEqual(nextDefaultExtensions);
  }
});
