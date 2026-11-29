import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { ChapterNav } from './index';

// Without a `trailingSlash` Next config, as in this Storybook, next/link drops
// the trailing slash from internal hrefs.
const renderedHref = (href: string): string => href.replace(/(?<=.)\/$/, '');

const entries = [
  { href: '/intro-to-storybook/react/en/get-started/', title: 'Get started' },
  {
    href: '/intro-to-storybook/react/en/simple-component/',
    title: 'Simple component',
  },
  {
    href: '/intro-to-storybook/react/en/composite-component/',
    title: 'Composite component',
  },
  { href: '/intro-to-storybook/react/en/data/', title: 'Data' },
  { href: '/intro-to-storybook/react/en/screen/', title: 'Screens' },
  { href: '/intro-to-storybook/react/en/deploy/', title: 'Deploy' },
  { href: '/intro-to-storybook/react/en/test/', title: 'Visual Testing' },
  {
    href: '/intro-to-storybook/react/en/accessibility-testing/',
    title: 'Accessibility Testing',
  },
  { href: '/intro-to-storybook/react/en/conclusion/', title: 'Conclusion' },
  { href: '/intro-to-storybook/react/en/contribute/', title: 'Contribute' },
];

const meta = preview.meta({
  title: 'ChapterNav',
  component: ChapterNav,
  parameters: { layout: 'padded' },
  args: {
    label: 'Chapters',
    entries,
    activeHref: '/intro-to-storybook/react/en/simple-component/',
    className: 'ui-w-60',
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Chapters' });
    const links = within(nav).getAllByRole('link');
    await expect(links).toHaveLength(entries.length);
    for (const [index, entry] of entries.entries()) {
      await expect(links[index]).toHaveAttribute(
        'href',
        renderedHref(entry.href),
      );
      await expect(links[index]).toHaveTextContent(entry.title);
    }
    await expect(
      within(nav).getByRole('link', { name: 'Simple component' }),
    ).toHaveAttribute('aria-current', 'page');
    const current = links.filter((link) => link.hasAttribute('aria-current'));
    await expect(current).toHaveLength(1);
  },
});

export const NoCurrentChapter = meta.story({
  args: { activeHref: '/intro-to-storybook/react/en/' },
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Chapters' });
    const links = within(nav).getAllByRole('link');
    await expect(
      links.filter((link) => link.hasAttribute('aria-current')),
    ).toHaveLength(0);
  },
});
