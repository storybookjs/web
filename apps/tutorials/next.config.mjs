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

/** @type {import('next').NextConfig} */
const nextConfig = withPlausibleProxy()({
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
        // A page's URL asked for as Markdown answers with the page's Markdown
        { source: '/', destination: '/llms.txt', ...acceptsMarkdownOnly },
        {
          source: `/${guide}/`,
          destination: '/markdown/:guide',
          ...acceptsMarkdownOnly,
        },
        {
          source: `/${guide}/${framework}/${language}/${chapter}/`,
          destination: '/markdown/:guide/:framework/:language/:chapter',
          ...acceptsMarkdownOnly,
        },
      ],
    };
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

export default nextConfig;
