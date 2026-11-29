import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import { User } from './index';

const avatar = (initials: string, background: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${background}"/><text x="40" y="50" font-family="sans-serif" font-size="28" font-weight="700" fill="#fff" text-anchor="middle">${initials}</text></svg>`,
  )}`;

const meta = preview.meta({
  title: 'User',
  component: User,
  parameters: { layout: 'centered' },
  args: {
    src: avatar('TC', '#1778E9'),
    name: 'Tom Coleman',
    detail: 'Storybook core',
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: 'Tom Coleman' }),
    ).toHaveAttribute('alt', 'Tom Coleman');
    await expect(canvas.getByText('Tom Coleman')).toBeVisible();
    await expect(canvas.getByText('Storybook core')).toBeVisible();
  },
});

export const WithoutDetail = meta.story({
  args: { detail: undefined },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: 'Tom Coleman' }),
    ).toBeVisible();
    await expect(canvas.getByText('Tom Coleman')).toBeVisible();
    await expect(canvas.queryByText('Storybook core')).not.toBeInTheDocument();
  },
});

export const LongText = meta.story({
  args: {
    src: avatar('CS', '#6F2CAC'),
    name: 'Carlos Iván Suarez Hernández',
    detail: 'Senior frontend engineer and design systems lead',
    className: 'ui-w-56',
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('Senior frontend engineer and design systems lead'),
    ).toBeVisible();
  },
});
