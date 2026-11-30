import { withPlausibleProxy } from 'next-plausible';

/** @type {import('next').NextConfig} */
const nextConfig = withPlausibleProxy()({
  basePath: '/tutorials',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  transpilePackages: ['@repo/ui', '@repo/utils'],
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
