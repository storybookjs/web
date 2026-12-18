import { site } from './site';

/**
 * Prefixes a root-relative path with the site's base path, for URLs that Next
 * does not prefix itself (plain `<a>`, `<img>` and `<video>` sources). Paths
 * that already carry the base path, absolute and protocol-relative URLs,
 * hashes and relative paths are returned unchanged.
 */
export function withBasePath(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  if (path === site.basePath || path.startsWith(`${site.basePath}/`)) {
    return path;
  }
  return `${site.basePath}${path}`;
}

/**
 * The public URL of a path within the site.
 *
 * @param path - Root-relative path, without the base path
 */
export function absoluteUrl(path: string): string {
  return `${site.origin}${site.basePath}${path}`;
}
