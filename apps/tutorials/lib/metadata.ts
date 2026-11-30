import type { Metadata } from 'next';
import { absoluteUrl } from './base-path';
import type { Guide } from './content';

/**
 * The guide page's title, description, canonical URL and social cards. The
 * card image is the guide's own `opengraph-cover.jpg`. Open Graph and Twitter
 * fields replace the root layout's as a whole, so each is complete here.
 */
export function guideMetadata(guide: Guide): Metadata {
  const { title, description } = guide.frontmatter;
  const url = absoluteUrl(guide.href);
  const image = absoluteUrl(`/${guide.slug}/opengraph-cover.jpg`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [image] },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}
