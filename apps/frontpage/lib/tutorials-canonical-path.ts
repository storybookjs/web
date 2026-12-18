/** A path segment of a tutorial page: none has a dot, unlike a file name */
const segment = '[^/.]+';
/**
 * Matches the index, a page or a Markdown URL of the tutorials in any case:
 * up to four segments, then `.md`, a slash or nothing. Other files, such as
 * images, have an extension and do not match.
 */
const pagePathPattern = new RegExp(
  `^/tutorials((?:/${segment}){0,4})(\\.md|/)?$`,
  'i',
);
/** A language with a region, such as `zh-cn` */
const regionalLanguagePattern = /^[a-z]{2}-[a-z]{2}$/;
/** Position of the language in `/<guide>/<framework>/<language>/<chapter>` */
const languageIndex = 2;

/**
 * The path of a tutorials page in the case the tutorials app serves it, or
 * `null` when the path is already in that case or is not a tutorials page.
 * Tutorial URLs are lowercase, except the region of a language: `zh-CN`,
 * not `zh-cn`. A trailing slash or `.md` is kept as it is.
 *
 * The tutorials app matches paths by exact case, and its own middleware does
 * not run for requests that arrive through this site's proxy rule for
 * `/tutorials/*`. This site's middleware therefore redirects a path in
 * another case to this one. The rule depends on the content's directory
 * names, which the tutorials' content tests keep in this form.
 *
 * @param pathname - Path of the request, with the `/tutorials` prefix
 */
export function tutorialsCanonicalPath(pathname: string): string | null {
  const match = pagePathPattern.exec(pathname);
  if (!match) return null;
  const [, path, suffix = ''] = match;

  const segments = path.split('/').slice(1);
  // `/tutorials/_next/` holds the app's build files, not pages
  if (segments[0]?.startsWith('_')) return null;

  const canonicalSegments = segments.map((value, index) => {
    const lower = value.toLowerCase();
    if (index !== languageIndex || !regionalLanguagePattern.test(lower)) {
      return lower;
    }
    return `${lower.slice(0, 3)}${lower.slice(3).toUpperCase()}`;
  });
  const canonical = ['/tutorials', ...canonicalSegments].join('/') + suffix;

  return canonical === pathname ? null : canonical;
}
