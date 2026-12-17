/** A path segment of a tutorial page: none has a dot, unlike a file name */
const segment = '[^/.]+';
/** Matches a guide page (one segment) or a chapter page (four segments) */
const pagePathPattern = new RegExp(
  `^/tutorials(/${segment}|(?:/${segment}){4})/?$`,
);

/**
 * The public Markdown URL path of a tutorials page, or `null` when the path
 * is not a tutorials page that has one. The index is answered by `llms.txt`;
 * guide and chapter pages by their `.md` URL.
 *
 * This site's middleware negotiates by `Accept` for the tutorials app,
 * because that app's own middleware does not run for requests that arrive
 * through this site's proxy rule for `/tutorials/*`. A new kind of tutorials
 * page that has a Markdown URL must be added here.
 *
 * @param pathname - Path of the request, with the `/tutorials` prefix
 */
export function tutorialsMarkdownPath(pathname: string): string | null {
  if (pathname === '/tutorials' || pathname === '/tutorials/') {
    return '/tutorials/llms.txt';
  }
  const path = pagePathPattern.exec(pathname)?.[1];
  // `/tutorials/markdown/` is the prefix of internal routes, not a guide
  if (!path || path === '/markdown') return null;
  return `/tutorials${path}.md`;
}
