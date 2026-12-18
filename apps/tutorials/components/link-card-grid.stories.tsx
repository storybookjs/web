import { RepoIcon, TwitterIcon } from '@storybook/icons';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';
import { LinkCard } from './link-card';
import { LinkCardGrid } from './link-card-grid';

const branchCard = (
  <LinkCard
    description="Keep your code in sync with this chapter. View the chapter-2 branch on GitHub."
    href="https://github.com/chromaui/learnstorybook-code/tree/chapter-2"
    icon={<RepoIcon size={24} />}
  />
);

const shareCard = (
  <LinkCard
    description="Is this free guide helping you? Tweet to give kudos and help other devs find it."
    href="https://twitter.com/intent/tweet?text=I%E2%80%99m%20learning%20Storybook!"
    icon={<TwitterIcon size={24} />}
  />
);

const bothCards = (
  <>
    {branchCard}
    {shareCard}
  </>
);

const meta = preview.meta({
  title: 'LinkCardGrid',
  component: LinkCardGrid,
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'desktop' } },
});

/** The grid's box and each card's, in order */
function boxes(links: HTMLElement[]) {
  const grid = links[0]?.parentElement;
  if (!grid) throw new Error('Expected the cards inside the grid');
  return {
    grid: grid.getBoundingClientRect(),
    cards: links.map((link) => link.getBoundingClientRect()),
  };
}

export const TwoCards = meta.story({
  args: { children: bothCards },
  play: async ({ canvas }) => {
    const { grid, cards } = boxes(canvas.getAllByRole('link'));
    const [code, share] = cards;
    // Side by side in two equal columns that fill the grid
    await expect(share?.top).toBe(code?.top);
    await expect(share?.left).toBeGreaterThan(code?.right ?? Infinity);
    await expect(share?.width).toBeCloseTo(code?.width ?? 0, 1);
    await expect(code?.left).toBeCloseTo(grid.left, 1);
    await expect(share?.right).toBeCloseTo(grid.right, 1);
  },
});

export const BranchCardAlone = meta.story({
  args: {
    children: (
      <>
        {branchCard}
        {null}
      </>
    ),
  },
  play: async ({ canvas }) => {
    const { grid, cards } = boxes(canvas.getAllByRole('link'));
    await expect(cards).toHaveLength(1);
    await expect(cards[0]?.width).toBeCloseTo(grid.width, 1);
  },
});

export const ShareCardAlone = meta.story({
  args: {
    children: (
      <>
        {null}
        {shareCard}
      </>
    ),
  },
  play: async ({ canvas }) => {
    const { grid, cards } = boxes(canvas.getAllByRole('link'));
    await expect(cards).toHaveLength(1);
    await expect(cards[0]?.width).toBeCloseTo(grid.width, 1);
  },
});

export const TwoCardsOnPhone = meta.story({
  args: { children: bothCards },
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    const { grid, cards } = boxes(canvas.getAllByRole('link'));
    const [code, share] = cards;
    // Stacked, each as wide as the grid
    await expect(share?.top).toBeGreaterThan(code?.bottom ?? Infinity);
    await expect(code?.width).toBeCloseTo(grid.width, 1);
    await expect(share?.width).toBeCloseTo(grid.width, 1);
  },
});
