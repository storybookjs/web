/** A path segment of a tutorial page: none has a dot, unlike a file name */
const segment = '[^/.]+';
/** Matches a route under `/markdown`, the prefix of the route handlers */
const internalRoutePattern = new RegExp(`^/markdown((?:/${segment}){1,4})/?$`);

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
