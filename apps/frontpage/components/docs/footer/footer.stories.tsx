import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { DocsContext } from '../../../app/docs/provider';
import { DocsFooter } from './footer';

const docsValue = {
  activeRenderer: 'react',
  activeLanguage: 'js',
  activePackageManager: 'npm',
  activeSnippetTabs: [],
  activeDismissals: [],
  setRenderer: fn(),
  setLanguage: fn(),
  setPackageManager: fn(),
  setSnippetTabs: fn(),
  setDismissals: fn(),
};

const meta = preview.meta({
  title: 'Docs/Footer/Footer',
  component: DocsFooter,
  parameters: {
    nextjs: { navigation: { pathname: '/docs/get-started/install' } },
  },
  decorators: [
    (Story) => (
      <DocsContext.Provider value={docsValue}>
        <div className="p-8">
          <Story />
        </div>
      </DocsContext.Provider>
    ),
  ],
  args: {
    isIndexPage: false,
    sendFeedback: fn(() => Promise.resolve({ status: 'ok' as const })),
  },
});

/** The pill that holds "Was this page useful?" and the reactions */
const pillOf = (canvasElement: HTMLElement): Element => {
  const text = Array.from(canvasElement.querySelectorAll('div')).find(
    (div) => div.firstChild?.textContent === 'Was this page useful?',
  );
  if (!text?.parentElement) throw new Error('No feedback pill rendered');
  return text.parentElement;
};

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    // The feedback callout's lime and amber border
    const { backgroundImage } = getComputedStyle(pillOf(canvasElement));
    await expect(backgroundImage).toContain('rgb(132, 204, 22)');
    await expect(backgroundImage).toContain('rgb(245, 158, 11)');
  },
});

export const AfterThumbsUp = meta.story({
  play: async ({ canvas, userEvent }) => {
    const up = canvas.getByRole('button', { name: '👍' });
    await userEvent.click(up);
    // Lime, not blue
    await expect(getComputedStyle(up).backgroundColor).toBe(
      'rgb(217, 249, 157)',
    );
  },
});

export const Dark = meta.story({
  decorators: [
    (Story) => (
      <div className="dark bg-slate-950 text-slate-300">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    // The dark theme's lime and amber
    const { backgroundImage } = getComputedStyle(pillOf(canvasElement));
    await expect(backgroundImage).toContain('rgb(163, 230, 53)');
    await expect(backgroundImage).toContain('rgb(251, 191, 36)');
  },
});
