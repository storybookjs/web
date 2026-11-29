// Without a `trailingSlash` Next config, as in this Storybook, next/link drops
// the trailing slash from internal hrefs.
export const renderedHref = (href: string): string =>
  href.replace(/(?<=.)\/$/, '');
