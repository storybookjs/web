import { absoluteUrl } from './base-path';
import { type ContentIndex, getChapters, getGuides } from './content';

/**
 * The public URL of every page: the index, each guide and each chapter, in
 * content order. Pages of draft guides are listed only with `includeDrafts`.
 */
export function getSitemapUrls(
  index: ContentIndex,
  opts: { includeDrafts: boolean },
): string[] {
  return [
    '/',
    ...getGuides(index, opts).map((guide) => guide.href),
    ...getChapters(index, opts).map((chapter) => chapter.href),
  ].map(absoluteUrl);
}
