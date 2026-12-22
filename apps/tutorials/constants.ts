import { site } from './lib/site';

/**
 * The origin the site is reached at: the dev server's address while `next
 * dev` runs, the canonical origin everywhere else.
 */
export const host =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:3002'
    : site.origin;
