import { CommitIcon, ShareAltIcon } from '@storybook/icons';
import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { renderedHref } from '../rendered-href';
import { LinkCard } from './index';

const meta = preview.meta({
  title: 'LinkCard',
  component: LinkCard,
  parameters: { layout: 'padded' },
  args: {
    href: '/intro-to-storybook/react/en/simple-component/',
    title: 'Build a simple component',
    description: 'Build a simple component in isolation',
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(1);
    await expect(links[0]).toHaveAttribute(
      'href',
      renderedHref('/intro-to-storybook/react/en/simple-component/'),
    );
    await expect(links[0]).not.toHaveAttribute('target');
    await expect(links[0]).not.toHaveAttribute('lang');
    await expect(
      within(links[0]).getByText('Build a simple component'),
    ).toBeVisible();
    await expect(
      within(links[0]).getByText('Build a simple component in isolation'),
    ).toBeVisible();
  },
});

export const InAnotherLanguage = meta.story({
  args: {
    href: '/intro-to-storybook/react/es/simple-component/',
    title: 'Construye un componente simple',
    description: 'Construye un componente simple en aislamiento',
    lang: 'es',
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', {
      name: /Construye un componente simple/,
    });
    await expect(link).toHaveAttribute('lang', 'es');
  },
});

export const WithAction = meta.story({
  args: {
    title: 'Assemble a composite component',
    description: 'Assemble a composite component out of simpler components',
    href: '/intro-to-storybook/react/en/composite-component/',
    action: 'Next chapter',
  },
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(1);
    await expect(links[0]).toHaveAttribute(
      'href',
      renderedHref('/intro-to-storybook/react/en/composite-component/'),
    );
    await expect(within(links[0]).getByText('Next chapter')).toBeVisible();
  },
});

export const ExternalWithIcon = meta.story({
  args: {
    href: 'https://github.com/chromaui/learnstorybook-code/commit/1e576c5',
    title: undefined,
    icon: <CommitIcon size={20} />,
    description: (
      <>Keep your code in sync with this chapter. View 1e576c5 on GitHub.</>
    ),
  },
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(1);
    await expect(links[0]).toHaveAttribute(
      'href',
      'https://github.com/chromaui/learnstorybook-code/commit/1e576c5',
    );
    await expect(links[0]).toHaveAttribute('target', '_blank');
    await expect(links[0]).toHaveAttribute('rel', 'noopener');
    await expect(
      within(links[0]).getByText(
        'Keep your code in sync with this chapter. View 1e576c5 on GitHub.',
      ),
    ).toBeVisible();
  },
});

export const ExternalWithAction = meta.story({
  args: {
    href: 'https://bsky.app/intent/compose?text=Intro%20to%20Storybook',
    title: 'Is this free guide helping you?',
    icon: <ShareAltIcon size={20} />,
    description: 'Share it to give kudos and help other devs find it.',
    action: 'Share',
  },
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(1);
    await expect(links[0]).toHaveAttribute('target', '_blank');
    await expect(links[0]).toHaveAttribute('rel', 'noopener');
    await expect(within(links[0]).getByText('Share')).toBeVisible();
  },
});
