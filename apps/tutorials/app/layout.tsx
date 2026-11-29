import type { Metadata } from 'next';
import { cn, fetchGithubCount } from '@repo/utils';
import { Nunito_Sans as nunitoSans } from 'next/font/google';
import { Header, Footer, Container } from '@repo/ui';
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

/** The star count shown in the header, or 0 (which hides it) when GitHub can't be reached */
async function getGithubCount(): Promise<number> {
  try {
    const { number } = await fetchGithubCount();
    return number;
  } catch {
    return 0;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const githubCount = await getGithubCount();

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          'min-h-screen bg-white font-sans antialiased dark:bg-slate-950',
          fontSans.variable,
        )}
      >
        <Header
          algoliaApiKey={process.env.NEXT_PUBLIC_ALGOLIA_API_KEY!}
          githubCount={githubCount}
        />
        <Providers>
          <SnippetPreferencesProvider>
            <Container>{children}</Container>
          </SnippetPreferencesProvider>
        </Providers>
        <Footer />
      </body>
      <GoogleAnalytics gaId="G-MN8NJ34M7T" />
    </html>
  );
}
