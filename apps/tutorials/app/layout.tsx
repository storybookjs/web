import type { Metadata } from 'next';
import { cn } from '@repo/utils';
import { Nunito_Sans as nunitoSans } from 'next/font/google';
import { Footer } from '@repo/ui';
import { GoogleAnalytics } from '@next/third-parties/google';
import { site } from '../lib/site';
import { absoluteUrl } from '../lib/base-path';
import { SnippetPreferencesProvider } from '../components/snippet-preferences';
import { Providers } from './providers';

import '@docsearch/css';
import './globals.css';
import '@repo/ui/styles.css';

const fontSans = nunitoSans({
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: false,
  variable: '--font-sans',
});

const coverImage = absoluteUrl('/opengraph-cover.jpg');

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: {
    template: `%s | ${site.title}`,
    default: site.title,
  },
  description: site.description,
  verification: {
    google: 'YjriYM9U-aWxhu_dv3PWfCFQ3JNkb7ndk7r_mUlCKAY',
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: absoluteUrl('/'),
    images: [coverImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: [coverImage],
  },
};

/**
 * The site header is left to the pages: the `(site)` layout and the 404 page
 * show the sticky one, and the guide page puts its own on the hero band.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Imported only in development, so production bundles leave it out
  const { ContentRefresh } =
    process.env.NODE_ENV === 'development'
      ? await import('../components/content-refresh')
      : { ContentRefresh: null };

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          'min-h-screen bg-white font-sans antialiased dark:bg-slate-950',
          fontSans.variable,
        )}
      >
        <Providers>
          <SnippetPreferencesProvider>{children}</SnippetPreferencesProvider>
        </Providers>
        <Footer />
        {ContentRefresh ? <ContentRefresh /> : null}
      </body>
      <GoogleAnalytics gaId="G-MN8NJ34M7T" />
    </html>
  );
}
