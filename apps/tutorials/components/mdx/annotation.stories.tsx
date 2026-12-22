import type { ReactNode } from 'react';
import { expect, screen } from 'storybook/test';
import preview from '../../.storybook/preview';
import { Annotation } from './annotation';

/** Story args are plain strings; the component accepts any ReactNode. */
const asText = (node: ReactNode): string =>
  typeof node === 'string' ? node : '';

const meta = preview.meta({
  title: 'Annotation',
  component: Annotation,
  parameters: { layout: 'centered' },
  args: {
    children: 'CDD',
    tooltip:
      'Component-Driven Development',
  },
  decorators: [
    (Story) => (
      <p className="max-w-md text-base leading-7 text-slate-800 dark:text-slate-200">
        We’ll build our UI following a <Story /> methodology.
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
    children: 'bottom-up',
    tooltip:
      'Starting with components and ending with screens. Building this way helps you scale the amount of complexity you’re faced with as you build out the UI.',
  },
});
