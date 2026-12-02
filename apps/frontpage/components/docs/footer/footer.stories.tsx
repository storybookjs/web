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
    // The feedback callout's teal outline, on the page's own background
    const style = getComputedStyle(pillOf(canvasElement));
    await expect(style.borderTopColor).toBe('rgb(13, 148, 136)');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  },
});

export const AfterThumbsUp = meta.story({
  play: async ({ canvas, userEvent }) => {
    const up = canvas.getByRole('button', { name: '👍' });
    await userEvent.click(up);
    // Teal, not blue
    await expect(getComputedStyle(up).backgroundColor).toBe(
      'rgb(204, 251, 241)',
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
    // The dark theme's teal
    await expect(getComputedStyle(pillOf(canvasElement)).borderTopColor).toBe(
      'rgb(20, 184, 166)',
    );
  },
});
