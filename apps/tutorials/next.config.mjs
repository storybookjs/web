import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { withPlausibleProxy } from 'next-plausible';

// Path segments of tutorial pages: none has a dot, unlike a file name
const guide = ':guide([^/.]+)';
const framework = ':framework([^/.]+)';
const language = ':language([^/.]+)';
const chapter = ':chapter([^/.]+)';

/** A request whose `Accept` header asks for Markdown and not for HTML */
const acceptsMarkdownOnly = {
  has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
  missing: [{ type: 'header', key: 'accept', value: '.*text/html.*' }],
};

/**
 * Page URLs that answer with the page's Markdown when asked for Markdown only,
 * each with the route that serves it. Their responses depend on `Accept`, so
 * the same list drives the rewrites and the cache headers; any new negotiated
 * page belongs here.
 */
const negotiatedPages = [
  { source: '/', destination: '/llms.txt' },
  { source: `/${guide}/`, destination: '/markdown/:guide' },
  {
    source: `/${guide}/${framework}/${language}/${chapter}/`,
    destination: '/markdown/:guide/:framework/:language/:chapter',
  },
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
          ...negotiatedPages.map((page) => ({
            ...page,
            ...acceptsMarkdownOnly,
          })),
        ],
      };
    },
    async headers() {
      // Netlify's CDN caches a page by its URL unless told to vary. Next
      // replaces a page's `Vary` with its own, so `Accept` goes in the CDN's
      // own header, which Netlify's Next runtime merges with its list.
      return negotiatedPages.map(({ source }) => ({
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
