import { expect, userEvent, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { withBasePath } from '../../lib/base-path';
import { ChapterNav } from './chapter-nav';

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
].map((entry) => ({ ...entry, lang: 'en' }));

const meta = preview.meta({
  title: 'ChapterNav',
  component: ChapterNav,
  parameters: { layout: 'padded' },
  args: {
    label: 'Chapters',
    entries,
    activeHref: '/intro-to-storybook/react/en/simple-component/',
    className: 'w-60',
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
        withBasePath(entry.href),
      );
      await expect(links[index]).toHaveTextContent(entry.title);
      await expect(links[index]).toHaveAttribute('lang', entry.lang);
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

export const CollapsedOnMobile = meta.story({
  args: { className: undefined },
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Chapters' });
    const toggle = within(nav).getByRole('button', { name: 'Chapters' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(within(nav).queryAllByRole('link')).toHaveLength(0);

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(within(nav).getAllByRole('link')).toHaveLength(entries.length);

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(within(nav).queryAllByRole('link')).toHaveLength(0);
  },
});
