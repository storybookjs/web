import type { ComponentProps } from 'react';
import { Header } from '@repo/ui';
import { fetchGithubCount } from '@repo/utils';

/** The star count shown in the header, or 0 (which hides it) when GitHub can't be reached */
async function getGithubCount(): Promise<number> {
  try {
    const { number } = await fetchGithubCount();
    return number;
  } catch {
    return 0;
  }
}

interface SiteHeaderProps {
  /**
   * `system` (the default) is sticky and frosted; `home` is transparent with
   * white text, for a page that puts it on a coloured band.
   */
  variant?: ComponentProps<typeof Header>['variant'];
}

/** The storybook.js.org header, with the eyebrow bar above it */
export async function SiteHeader({ variant }: SiteHeaderProps) {
  const githubCount = await getGithubCount();

  return (
    <Header
      algoliaApiKey={process.env.NEXT_PUBLIC_ALGOLIA_API_KEY!}
      githubCount={githubCount}
      variant={variant}
    />
  );
}
