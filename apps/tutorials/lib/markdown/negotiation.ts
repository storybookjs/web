/** A path segment of a tutorial page: none has a dot, unlike a file name */
const segment = '[^/.]+';
const guidePage = new RegExp(`^/(${segment})/?$`);
const chapterPage = new RegExp(
  `^/(${segment})/(${segment})/(${segment})/(${segment})/?$`,
);
const internalRoute = new RegExp(`^/markdown((?:/${segment}){1,4})/?$`);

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
  const chapter = chapterPage.exec(pathname);
  if (chapter) return `/markdown/${chapter.slice(1).join('/')}`;
  const guide = guidePage.exec(pathname);
  // `/markdown/` itself is the internal route's prefix, not a guide
  if (guide && guide[1] !== 'markdown') return `/markdown/${guide[1]}`;
  return null;
}

/**
 * The public `.md` path of a route under `/markdown`, or `null` for any other
 * path. Those routes are internal: readers and agents use the `.md` URLs.
 *
 * @param pathname - Path of the request, without the base path
 */
export function publicMarkdownPath(pathname: string): string | null {
  const match = internalRoute.exec(pathname);
  return match ? `${match[1]}.md` : null;
}
