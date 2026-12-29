import { absoluteUrl } from '../base-path';

const isRootRelative = (href: string): boolean =>
  href.startsWith('/') && !href.startsWith('//');

/**
 * The path of a page's Markdown: a chapter's or guide's path with `.md` in
 * place of its trailing slash, or `/llms.txt` for the index. A query and hash
 * are kept after it. Any other href (a hash on the same page, a
 * protocol-relative or absolute URL) is returned unchanged.
 *
 * @param pageHref - Root-relative page path, without the base path, e.g.
 *   '/intro-to-storybook/react/en/get-started/'
 */
export function markdownHref(pageHref: string): string {
  if (!isRootRelative(pageHref)) return pageHref;
  const suffixStart = pageHref.search(/[?#]/);
  const pathname =
    suffixStart === -1 ? pageHref : pageHref.slice(0, suffixStart);
  const suffix = suffixStart === -1 ? '' : pageHref.slice(suffixStart);
  const page = pathname.replace(/\/+$/, '');

  return `${page === '' ? '/llms.txt' : `${page}.md`}${suffix}`;
}

/** The path of the Markdown holding every chapter of one translation of a guide */
export function wholeGuideHref(
  guide: string,
  framework: string,
  language: string,
): string {
  return `/${guide}/${framework}/${language}.md`;
}

/**
 * The public URL of a page's Markdown (see `markdownHref`). An href that is
 * not root-relative is returned unchanged.
 */
export function markdownUrl(pageHref: string): string {
  return isRootRelative(pageHref)
    ? absoluteUrl(markdownHref(pageHref))
    : pageHref;
}
