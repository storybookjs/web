import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import { NotFound } from './index';

const meta = preview.meta({
  title: 'NotFound',
  component: NotFound,
  parameters: { layout: 'fullscreen' },
  args: { algoliaApiKey: 'algoliaApiKey' },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { name: '404' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('heading', { name: 'Search the docs' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('link', { name: 'Chat now' }),
    ).toHaveAttribute('href', 'https://discord.gg/storybook');
    await expect(
      canvas.getByRole('link', { name: 'View GitHub Issues' }),
    ).toHaveAttribute('href', 'https://github.com/storybookjs/storybook');
  },
});
