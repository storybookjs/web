import { fn, expect, userEvent, waitFor } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { DocsContext } from '../../../app/docs/provider';
import { Form } from './form';
import type { SendFeedback } from './types';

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
  title: 'Docs/Footer/Form',
  component: Form,
  parameters: {
    nextjs: { navigation: { pathname: '/docs/get-started/install' } },
  },
  decorators: [
    (Story) => (
      <DocsContext.Provider value={docsValue}>
        <div className="w-[340px] rounded border border-zinc-200 p-3">
          <Story />
        </div>
      </DocsContext.Provider>
    ),
  ],
  args: {
    reaction: 'up',
    setReaction: fn(),
    sendFeedback: fn<SendFeedback>(() => Promise.resolve({ status: 'ok' })),
  },
});

/**
 * Waits until an element and its ancestors have faded in, so the checks
 * after it, the accessibility checks included, see its final colours
 */
const fadedIn = (element: Element) =>
  waitFor(async () => {
    for (let node: Element | null = element; node; node = node.parentElement) {
      await expect(getComputedStyle(node).opacity).toBe('1');
    }
  });

/** The teal of the form's button and link text in the light theme */
const teal = 'rgb(15, 118, 110)';

export const Default = meta.story({
  play: async ({ canvas }) => {
    // A teal ghost button, not a solid blue one
    const submit = canvas.getByRole('button', { name: /send feedback/i });
    await fadedIn(submit);
    await expect(getComputedStyle(submit).color).toBe(teal);
    await expect(getComputedStyle(submit).backgroundColor).toBe(
      'rgba(0, 0, 0, 0)',
    );
    await expect(
      getComputedStyle(canvas.getByLabelText('Optional feedback')).borderColor,
    ).toBe('rgb(13, 148, 136)');
  },
});

export const Dark = meta.story({
  decorators: [
    (Story) => (
      <div className="dark bg-slate-950 p-3 text-slate-300">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const submit = canvas.getByRole('button', { name: /send feedback/i });
    await fadedIn(submit);
    await expect(getComputedStyle(submit).color).toBe('rgb(45, 212, 191)');
  },
});

export const SuccessAfterSubmit = meta.story({
  args: {
    sendFeedback: fn<SendFeedback>(() =>
      Promise.resolve({
        status: 'ok',
        url: 'https://github.com/storybookjs/storybook/discussions/0',
      }),
    ),
  },
  play: async ({ canvas, args }) => {
    const submit = canvas.getByRole('button', { name: /send feedback/i });
    await userEvent.click(submit);
    await expect(args.sendFeedback).toHaveBeenCalled();
    const received = await canvas.findByText(
      /your feedback has been received/i,
    );
    await fadedIn(received);
    await expect(
      getComputedStyle(canvas.getByRole('link', { name: /view on github/i }))
        .color,
    ).toBe(teal);
  },
});

export const FailureAfterSubmit = meta.story({
  args: {
    sendFeedback: fn<SendFeedback>(() =>
      Promise.resolve({
        status: 'fail',
        message: 'Could not submit feedback. Please try again.',
      }),
    ),
  },
  play: async ({ canvas, args }) => {
    const submit = canvas.getByRole('button', { name: /send feedback/i });
    await userEvent.click(submit);
    await expect(args.sendFeedback).toHaveBeenCalled();
    await fadedIn(await canvas.findByText(/could not submit feedback/i));
  },
});
