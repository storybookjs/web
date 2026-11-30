import { loadContent } from '../../../lib/content';
import { showDrafts } from '../../../lib/content/drafts';
import { getSitemapUrls } from '../../../lib/sitemap';

export const dynamic = 'force-static';

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** Every page of the site, for search engines and the main site's sitemap index */
export function GET(): Response {
  const urls = getSitemapUrls(loadContent(), { includeDrafts: showDrafts() });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `<url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml' },
  });
}
