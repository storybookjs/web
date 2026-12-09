import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { withPlausibleProxy } from 'next-plausible';

// Path segments of tutorial pages: none has a dot, unlike a file name
const guide = ':guide([^/.]+)';
const framework = ':framework([^/.]+)';
const language = ':language([^/.]+)';
const chapter = ':chapter([^/.]+)';

/**
 * Page URLs that answer with the page's Markdown when asked for Markdown only.
 * `middleware.ts` does the negotiation; these are the sources whose response
 * depends on `Accept`, which get the cache header below. Any new negotiated
 * page belongs here and in `lib/markdown/negotiation.ts`.
 */
const negotiatedPages = [
  '/',
  `/${guide}/`,
  `/${guide}/${framework}/${language}/${chapter}/`,
];

const pageExtensions = ['tsx', 'ts', 'jsx', 'js'];

/**
 * @param {string} phase - The Next.js phase the config is loaded for
 * @returns {import('next').NextConfig}
 */
export default function nextConfig(phase) {
  return withPlausibleProxy()({
    // Route files named `route.dev.ts` exist in the development server only
    pageExtensions:
      phase === PHASE_DEVELOPMENT_SERVER
        ? [...pageExtensions, 'dev.ts']
        : pageExtensions,
    basePath: '/tutorials',
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
    transpilePackages: ['@repo/ui', '@repo/utils'],
    async rewrites() {
      return {
        beforeFiles: [
          // Markdown URLs, served by the route handlers under /markdown
          { source: `/${guide}.md`, destination: '/markdown/:guide' },
          {
            source: `/${guide}/${framework}/${language}.md`,
            destination: '/markdown/:guide/:framework/:language',
          },
          {
            source: `/${guide}/${framework}/${language}/${chapter}.md`,
            destination: '/markdown/:guide/:framework/:language/:chapter',
          },
        ],
      };
    },
    async headers() {
      // The middleware answers Markdown requests before Netlify's CDN looks
      // in its cache, and marks those answers as not to be stored. This
      // header is a second guard: it tells the CDN to keep answers to
      // different `Accept` values apart. Next replaces a page's `Vary` with
      // its own, so `Accept` goes in the CDN's own header, which Netlify's
      // Next runtime merges with its list.
      return negotiatedPages.map((source) => ({
        source,
        headers: [{ key: 'Netlify-Vary', value: 'header=Accept' }],
      }));
    },
    async redirects() {
      return [
        {
          source: '/',
          destination: '/tutorials/',
          basePath: false,
          permanent: false,
        },
        {
          source: '/create-an-addon',
          destination: 'https://storybook.js.org/docs/addons/writing-addons',
          permanent: true,
        },
      ];
    },
  });
}
