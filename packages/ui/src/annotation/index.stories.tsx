import type { ReactNode } from 'react';
import { expect, screen } from 'storybook/test';
import preview from '../../.storybook/preview';
import { Annotation } from './index';

/** Story args are plain strings; the component accepts any ReactNode. */
const asText = (node: ReactNode): string =>
  typeof node === 'string' ? node : '';

const meta = preview.meta({
  title: 'Annotation',
  component: Annotation,
  parameters: { layout: 'centered' },
  args: {
    children: '23.1%',
    tooltip:
      'p < 0.001',
  },
  decorators: [
    (Story) => (
      <p className="ui-max-w-md ui-text-base ui-leading-7 ui-text-slate-800 dark:ui-text-slate-200">
        Storybook is, on average, <Story /> faster.
      </p>
    ),
  ],
});

export const Default = meta.story({});

/**
 * Keyboard focus opens the tooltip. Screen readers do not need it: the
 * annotation follows the text inline, in a visually hidden span.
 */
export const Open = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const label = asText(args.children);
    const annotation = asText(args.tooltip);

    await userEvent.tab();
    const trigger = canvas.getByText(label);
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveTextContent(`${label} (${annotation})`);
    // Screen readers get the annotation from the text above, not twice.
    await expect(trigger).not.toHaveAttribute('aria-describedby');
    // The bubble renders in a portal, outside the canvas.
    await expect(await screen.findAllByText(annotation)).not.toHaveLength(0);
  },
});

export const LongTooltip = Open.extend({
  args: {
    children: 'statistically significant',
    tooltip:
      'Unlikely to be down to chance. For every number in this guide, the odds of seeing it if Storybook changed nothing are below 5%, and usually far below; we dropped everything that did not clear that bar.',
  },
});
