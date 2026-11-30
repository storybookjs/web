import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { withBasePath } from '../../lib/base-path';
import { GuideCard, type GuideCardProps } from './guide-card';

const aiReadyThumb = new URL(
  '../../public/guide-thumb/ai-ready-design-systems.svg',
  import.meta.url,
).href;
const introThumb = new URL(
  '../../public/guide-thumb/intro.svg',
  import.meta.url,
).href;
const uiTestThumb = new URL(
  '../../public/guide-thumb/ui-test.svg',
  import.meta.url,
).href;
const visualTestingThumb = new URL(
  '../../public/guide-thumb/visual-testing.svg',
  import.meta.url,
).href;

const guides = {
  intro: {
    href: '/intro-to-storybook/',
    title: 'Intro to Storybook',
    description:
      "Learn to create bulletproof UI components, along the way you'll build an app UI from scratch.",
    chapterCount: 9,
    imageSrc: introThumb,
    themeColor: '#6F2CAC',
  },
  aiReady: {
    href: '/ai-ready-design-systems/',
    title: 'AI-ready Design Systems',
    description:
      'Prepare your design system content and workflows for coding agents.',
    chapterCount: 7,
    imageSrc: aiReadyThumb,
    themeColor: '#EA580C',
    themeGradientName: 'sunrise',
    isNew: true,
  },
  uiTesting: {
    href: '/ui-testing-handbook/',
    title: 'UI Testing Handbook',
    description: 'Testing techniques used by leading engineering teams',
    chapterCount: 9,
    imageSrc: uiTestThumb,
    themeColor: '#2A0481',
  },
  visualTesting: {
    href: '/visual-testing-handbook/',
    title: 'Visual Testing Handbook',
    description:
      'Visual testing is a pragmatic yet precise way to check UI appearance.',
    chapterCount: 6,
    imageSrc: visualTestingThumb,
    themeColor: '#129F00',
  },
} satisfies Record<string, GuideCardProps>;

const meta = preview.meta({
  title: 'Guide/GuideCard',
  component: GuideCard,
  parameters: { layout: 'padded' },
  args: { ...guides.intro, className: 'w-[300px]' },
});

export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(1);
    const card = links[0];
    await expect(card).toHaveAttribute(
      'href',
      withBasePath('/intro-to-storybook/'),
    );
    await expect(card.style.background).toContain('rgb(111, 44, 172)');
    await expect(within(card).getByText('Intro to Storybook')).toBeVisible();
    await expect(
      within(card).getByText(
        "Learn to create bulletproof UI components, along the way you'll build an app UI from scratch.",
      ),
    ).toBeVisible();
    await expect(within(card).getByText('9 Chapters')).toBeVisible();
    await expect(within(card).queryByText('New')).not.toBeInTheDocument();
    const image = canvasElement.querySelector('img');
    await expect(image).toHaveAttribute('src', introThumb);
    await expect(image).toHaveAttribute('alt', '');
  },
});

export const OneChapter = meta.story({
  args: { chapterCount: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1 Chapter')).toBeVisible();
    await expect(canvas.queryByText(/Chapters/)).not.toBeInTheDocument();
  },
});

export const SunriseGradient = meta.story({
  args: guides.aiReady,
  play: async ({ canvas }) => {
    const card = canvas.getByRole('link');
    await expect(card).toHaveAttribute(
      'href',
      withBasePath('/ai-ready-design-systems/'),
    );
    await expect(card.style.background).toContain(
      'linear-gradient(135deg, rgb(234, 88, 12) 0%, rgb(219, 39, 119) 100%)',
    );
    await expect(within(card).getByText('New')).toBeVisible();
    await expect(within(card).getByText('7 Chapters')).toBeVisible();
  },
});

export const AiAuroraGradient = meta.story({
  args: { ...guides.aiReady, themeGradientName: 'aiAurora', isNew: false },
  play: async ({ canvas }) => {
    const card = canvas.getByRole('link');
    await expect(card.style.background).toContain('radial-gradient');
    await expect(within(card).queryByText('New')).not.toBeInTheDocument();
  },
});

export const WithoutChapterCountOrImage = meta.story({
  args: { chapterCount: undefined, imageSrc: undefined },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('link')).toBeVisible();
    await expect(canvas.queryByText(/Chapter/)).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('img')).toBeNull();
  },
});

export const LongText = meta.story({
  args: {
    ...guides.visualTesting,
    title: 'Visual Testing Handbook for Design System Maintainers',
    description:
      'Visual testing is a pragmatic yet precise way to check UI appearance. Capture every state of every component, compare it against a baseline and review the changes with your team.',
    isNew: true,
  },
  play: async ({ canvas }) => {
    const card = canvas.getByRole('link');
    await expect(
      within(card).getByText(
        'Visual Testing Handbook for Design System Maintainers',
      ),
    ).toBeVisible();
    await expect(within(card).getByText('New')).toBeVisible();
  },
});

export const Grid = meta.story({
  render: () => (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
      {Object.values(guides).map((guide) => (
        <li key={guide.href}>
          <GuideCard {...guide} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    const cards = canvas.getAllByRole('link');
    await expect(cards.map((card) => card.getAttribute('href'))).toEqual(
      Object.values(guides).map(({ href }) => withBasePath(href)),
    );
    // Cards that share a row are the same height.
    const rows = new Map<number, number[]>();
    for (const card of cards) {
      const { top, height } = card.getBoundingClientRect();
      rows.set(Math.round(top), [...(rows.get(Math.round(top)) ?? []), height]);
    }
    for (const heights of rows.values()) {
      await expect(new Set(heights).size).toBe(1);
    }
  },
});
