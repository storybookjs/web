import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { withBasePath } from '../../lib/base-path';
import { ChapterList, type ChapterEntry } from './chapter-list';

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
].map((entry) => ({ ...entry, lang: 'en' }));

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
      await expect(link).toHaveAttribute('href', withBasePath(entry.href));
      // The entry's title and description carry its language
      for (const text of [entry.title, entry.description ?? '']) {
        const element = item.getByText(text);
        await expect(element).toBeVisible();
        await expect(element).toHaveAttribute('lang', 'en');
        await expect(element).toHaveAttribute('dir', 'auto');
      }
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
    const link = within(items[0]).getByRole('link', { name: 'Get started' });
    await expect(link).toHaveAttribute(
      'href',
      withBasePath('/intro-to-storybook/react/en/get-started/'),
    );
    // Without a language, the entry takes the page's
    await expect(within(link).getByText('Get started')).not.toHaveAttribute(
      'lang',
    );
  },
});
