/** A path segment of a tutorial page: none has a dot, unlike a file name */
const segment = '[^/.]+';
/** Matches a guide page (one segment) or a chapter page (four segments) */
const pagePathPattern = new RegExp(`^(/${segment}|(?:/${segment}){4})/?$`);
/** Matches a route under `/markdown`, the prefix of the route handlers */
const internalRoutePattern = new RegExp(`^/markdown((?:/${segment}){1,4})/?$`);

/**
 * Whether a request asks for Markdown and not for HTML, the rule the docs
 * follow: its `Accept` header names `text/markdown` and not `text/html`.
 */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  const value = accept.toLowerCase();
  return value.includes('text/markdown') && !value.includes('text/html');
}

/**
 * The route that serves the Markdown of a page, or `null` when the path is
 * not a page that has one. The index is answered by `llms.txt`; guide and
 * chapter pages by the route handlers under `/markdown`.
 *
 * @param pathname - Path of the page, without the base path
 */
export function markdownRoute(pathname: string): string | null {
  if (pathname === '/' || pathname === '') return '/llms.txt';
  const path = pagePathPattern.exec(pathname)?.[1];
  // `/markdown/` itself is the internal routes' prefix, not a guide
  if (!path || path === '/markdown') return null;
  return `/markdown${path}`;
}

/**
 * The public `.md` path of a route under `/markdown`, or `null` for any other
 * path. Those routes are internal: readers and agents use the `.md` URLs.
 *
 * @param pathname - Path of the request, without the base path
 */
export function publicMarkdownPath(pathname: string): string | null {
  const match = internalRoutePattern.exec(pathname);
  return match ? `${match[1]}.md` : null;
}
