/**
 * Classifies a link in tutorial content. A root-relative link to a page (its
 * last path segment has no file extension) is internal, and gains the
 * trailing slash every page URL has, before any query or hash. Links to
 * files, other sites, hashes on the same page and relative links are returned
 * unchanged.
 */
export function resolveHref(href: string): { href: string; internal: boolean } {
  if (!href.startsWith('/') || href.startsWith('//')) {
    return { href, internal: false };
  }

  const suffixStart = href.search(/[?#]/);
  const pathname = suffixStart === -1 ? href : href.slice(0, suffixStart);
  const suffix = suffixStart === -1 ? '' : href.slice(suffixStart);
  const lastSegment = pathname.slice(pathname.lastIndexOf('/') + 1);

  if (lastSegment.includes('.')) return { href, internal: false };

  return {
    href: `${pathname.endsWith('/') ? pathname : `${pathname}/`}${suffix}`,
    internal: true,
  };
}
