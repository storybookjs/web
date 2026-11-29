import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { ChapterList, type ChapterEntry } from './index';

// Without a `trailingSlash` Next config, as in this Storybook, next/link drops
// the trailing slash from internal hrefs.
const renderedHref = (href: string): string => href.replace(/(?<=.)\/$/, '');

const entries: ChapterEntry[] = [
  {
    href: '/intro-to-storybook/react/en/get-started/',
    title: 'Get started',
    description: 'Set up Storybook in your development environment',
  },
  {
    href: '/intro-to-storybook/react/en/simple-component/',
    title: 'Simple component',
    description: 'Build a simple component in isolation',
  },
  {
    href: '/intro-to-storybook/react/en/composite-component/',
    title: 'Composite component',
    description: 'Assemble a composite component out of simpler components',
  },
  {
    href: '/intro-to-storybook/react/en/data/',
    title: 'Data',
    description: 'Learn how to wire in data to your UI component',
  },
  {
    href: '/intro-to-storybook/react/en/screen/',
    title: 'Screens',
    description: 'Construct a screen out of components',
  },
  {
    href: '/intro-to-storybook/react/en/deploy/',
    title: 'Deploy',
    description: 'Learn how to deploy Storybook online',
  },
  {
    href: '/intro-to-storybook/react/en/test/',
    title: 'Visual Testing',
    description: 'Learn the ways to test UI components',
  },
  {
    href: '/intro-to-storybook/react/en/accessibility-testing/',
    title: 'Accessibility Testing',
    description:
      'Learn how to integrate accessibility tests into your workflow',
  },
  {
    href: '/intro-to-storybook/react/en/conclusion/',
    title: 'Conclusion',
    description:
      'Put all your knowledge together and learn more Storybook techniques',
  },
  {
    href: '/intro-to-storybook/react/en/contribute/',
    title: 'Contribute',
    description: 'Help share Storybook with the world',
  },
];

const meta = preview.meta({
  title: 'ChapterList',
  component: ChapterList,
  parameters: { layout: 'padded' },
  args: { entries },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list');
    await expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    await expect(items).toHaveLength(entries.length);
    for (const [index, entry] of entries.entries()) {
      const item = within(items[index]);
      const link = item.getByRole('link');
      await expect(link).toHaveAttribute('href', renderedHref(entry.href));
      await expect(item.getByText(entry.title)).toBeVisible();
      await expect(item.getByText(entry.description ?? '')).toBeVisible();
    }
  },
});

export const WithoutDescriptions = meta.story({
  args: {
    entries: entries.slice(0, 3).map(({ href, title }) => ({ href, title })),
  },
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(3);
    await expect(
      within(items[0]).getByRole('link', { name: 'Get started' }),
    ).toHaveAttribute(
      'href',
      renderedHref('/intro-to-storybook/react/en/get-started/'),
    );
  },
});
