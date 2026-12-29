import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import { withBasePath } from '../../lib/base-path';
import { GuideHero } from './guide-hero';

const aiReadyCover = new URL(
  '../../public/guide-cover/ai-ready-design-systems.svg',
  import.meta.url,
).href;
const introCover = new URL(
  '../../public/guide-cover/intro.svg',
  import.meta.url,
).href;
const uiTestCover = new URL(
  '../../public/guide-cover/ui-test.svg',
  import.meta.url,
).href;
const visualTestingCover = new URL(
  '../../public/guide-cover/visual-testing.svg',
  import.meta.url,
).href;

// Name, URL segment and language tag of each language
const languages = [
  ['English', 'en', 'en'],
  ['Español', 'es', 'es'],
  ['Português', 'pt', 'pt'],
  ['简体中文', 'zh-CN', 'zh-CN'],
  ['正體中文', 'zh-TW', 'zh-TW'],
  ['Nederlandse', 'nl', 'nl'],
  ['Deutsche', 'de', 'de'],
  ['Polskie', 'pl', 'pl'],
  ['한국어', 'kr', 'ko'],
  ['日本語', 'jp', 'ja'],
  ['Svenska', 'se', 'sv'],
  ['Français', 'fr', 'fr'],
  ['Slovensko', 'si', 'sl'],
  ['български', 'bg', 'bg'],
  ['Italiano', 'it', 'it'],
  ['Türk', 'tr', 'tr'],
  ['Ελληνικά', 'gr', 'el'],
  ['русский', 'ru', 'ru'],
].map(([name, code, lang]) => ({
  name,
  href: `/intro-to-storybook/react/${code}/get-started/`,
  lang,
}));

/** The element carrying the theme background, around the hero's content */
const themeBand = (element: HTMLElement): HTMLElement =>
  element.closest<HTMLElement>('[style*="background"]')!;

const meta = preview.meta({
  title: 'Guide/GuideHero',
  component: GuideHero,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Intro to Storybook',
    description:
      'Storybook is the most popular UI component development tool for React, Vue, and Angular. It helps you develop and design UI components outside your app in an isolated environment. Learn Storybook to create bulletproof UI components, along the way you’ll build an app UI from scratch.',
    ctaHref: '/intro-to-storybook/react/en/get-started/',
    imageSrc: introCover,
    imageAnimation: 'float' as const,
    themeColor: '#6F2CAC',
    languages: languages.slice(0, 5),
    stats: [{ label: 'Chapters', value: 9 }],
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Intro to Storybook' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'Get started' }),
    ).toHaveAttribute(
      'href',
      withBasePath('/intro-to-storybook/react/en/get-started/'),
    );

    const languageNav = canvas.getByRole('navigation', { name: 'Languages' });
    const languageLinks = within(languageNav).getAllByRole('link');
    await expect(languageLinks).toHaveLength(5);
    for (const [index, language] of languages.slice(0, 5).entries()) {
      await expect(languageLinks[index]).toHaveTextContent(language.name);
      await expect(languageLinks[index]).toHaveAttribute(
        'href',
        withBasePath(language.href),
      );
      await expect(languageLinks[index]).toHaveAttribute('lang', language.lang);
      await expect(languageLinks[index]).toHaveAttribute(
        'hreflang',
        language.lang,
      );
    }

    // A single stat reads as one phrase on one line.
    const stat = canvas.getByRole('listitem');
    await expect(stat).toHaveTextContent(/^9 Chapters$/);
    const lineHeight = parseFloat(getComputedStyle(stat).lineHeight);
    await expect(stat.getBoundingClientRect().height).toBeLessThan(
      lineHeight * 1.5,
    );

    const image = canvas.getByRole('img', { name: 'Intro to Storybook' });
    await expect(image).toHaveAttribute('src', introCover);
    await expect(getComputedStyle(image).animationName).toBe('float');
  },
});

export const SunriseGradient = meta.story({
  args: {
    title: 'AI-ready Design Systems',
    description:
      'Coding agents are now writing production UI. This guide shows how to give them the context, documentation and feedback they need to build quality UI, aligned with your branding and UX principles, using Storybook as the bridge between your components and your agents.',
    ctaHref: '/ai-ready-design-systems/react/en/get-started/',
    ctaLabel: 'Start reading',
    imageSrc: aiReadyCover,
    imageAnimation: null,
    themeColor: '#EA580C',
    themeGradientName: 'sunrise',
    languages: languages.slice(0, 1),
    stats: [
      { label: 'Contributors', value: '12+' },
      { label: 'Chapters', value: 7 },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      themeBand(canvas.getByRole('heading', { level: 1 })).style.background,
    ).toContain(
      'linear-gradient(135deg, rgb(234, 88, 12) 0%, rgb(219, 39, 119) 100%)',
    );
    await expect(
      canvas.getByRole('link', { name: 'Start reading' }),
    ).toHaveAttribute(
      'href',
      withBasePath('/ai-ready-design-systems/react/en/get-started/'),
    );
    await expect(
      within(
        canvas.getByRole('navigation', { name: 'Languages' }),
      ).getAllByRole('link'),
    ).toHaveLength(1);

    // Several stats stack each value above its label.
    const stats = canvas.getAllByRole('listitem');
    await expect(stats.map((stat) => stat.textContent)).toEqual([
      '12+ Contributors',
      '7 Chapters',
    ]);
    const value = within(stats[0]).getByText('12+');
    const label = within(stats[0]).getByText('Contributors');
    await expect(value.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      label.getBoundingClientRect().top,
    );

    const image = canvas.getByRole('img', { name: 'AI-ready Design Systems' });
    await expect(getComputedStyle(image).animationName).toBe('none');
  },
});

export const AiAuroraGradient = meta.story({
  args: {
    ...SunriseGradient.input.args,
    themeGradientName: 'aiAurora',
  },
  play: async ({ canvas }) => {
    await expect(
      themeBand(canvas.getByRole('heading', { level: 1 })).style.background,
    ).toContain('radial-gradient');
  },
});

export const ManyLanguages = meta.story({
  args: {
    title: 'UI Testing Handbook',
    description:
      "A guide that highlights UI testing strategies used by scaled front-end teams. You'll learn to verify everything from visual appearance to logic and even detect integration issues. Along the way, we'll demonstrate how you can reduce bugs by automatically running your tests.",
    ctaHref: '/ui-testing-handbook/react/en/introduction/',
    imageSrc: uiTestCover,
    imageAnimation: null,
    themeColor: '#2A0481',
    languages,
    stats: [
      { label: 'Contributors', value: '20+' },
      { label: 'Chapters', value: 9 },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      within(
        canvas.getByRole('navigation', { name: 'Languages' }),
      ).getAllByRole('link'),
    ).toHaveLength(languages.length);
  },
});

export const NoLanguages = meta.story({
  args: {
    title: 'Visual Testing Handbook',
    description:
      'Visual testing is a pragmatic yet precise way to verify the look of UI components. It’s practiced by companies like Slack, Lonely Planet, and Walmart. This handbook gives you an overview of visual testing in Storybook.',
    ctaHref: '/visual-testing-handbook/react/en/introduction/',
    imageSrc: visualTestingCover,
    imageAnimation: null,
    themeColor: '#129F00',
    languages: [],
    stats: [{ label: 'Chapters', value: 6 }],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole('navigation', { name: 'Languages' }),
    ).not.toBeInTheDocument();
    await expect(canvas.queryByText(/Languages/)).not.toBeInTheDocument();
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
  },
});

export const WithTop = meta.story({
  args: {
    top: (
      <header className="border-b border-white/20 px-8 py-4">
        <a href="/">Back to tutorials</a>
      </header>
    ),
  },
  play: async ({ canvas }) => {
    // The top content sits on the themed band, before the hero's content,
    // and spans the band's full width.
    const band = themeBand(canvas.getByRole('heading', { level: 1 }));
    await expect(band.style.background).toContain('rgb(111, 44, 172)');
    // A site header there is still the page's banner landmark, which a
    // header inside sectioning content would not be.
    const top = canvas.getByRole('banner');
    await expect(band).toContainElement(top);
    await expect(top.closest('article, aside, main, nav, section')).toBeNull();
    await expect(top.getBoundingClientRect().width).toBe(
      band.getBoundingClientRect().width,
    );
    await expect(
      top.compareDocumentPosition(canvas.getByRole('heading', { level: 1 })),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await expect(
      canvas.getByRole('link', { name: 'Back to tutorials' }),
    ).toBeVisible();
  },
});

export const TitleOnly = meta.story({
  args: {
    description: undefined,
    ctaHref: undefined,
    imageSrc: undefined,
    imageAnimation: null,
    languages: [],
    stats: [],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Intro to Storybook' }),
    ).toBeVisible();
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
});
