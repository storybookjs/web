import { expect, waitFor } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Callout } from './callout';

const meta = preview.meta({
  title: 'MDX/Callout',
  component: Callout,
  parameters: {
    layout: 'padded',
  },
  args: {
    children: 'This is a callout message that gives the reader useful context.',
  },
});

export const Neutral = meta.story({
  args: { variant: 'neutral' },
});

export const Positive = meta.story({
  args: { variant: 'positive', icon: '✅' },
});

export const Info = meta.story({
  args: { variant: 'info' },
});

/** The callout's outer element */
const rootOf = (canvasElement: HTMLElement): Element => {
  const root = canvasElement.firstElementChild;
  if (!root) throw new Error('No callout rendered');
  return root;
};

/** The text of the callout's icon */
const iconOf = (canvasElement: HTMLElement): string | null | undefined =>
  canvasElement.querySelector('span[aria-hidden]')?.textContent;

export const Prompt = meta.story({
  args: {
    variant: 'prompt',
    children: 'Use this prompt with your AI assistant to scaffold a Storybook.',
    action: {
      label: 'Copy prompt',
      event: 'copy_storybook_prompt',
      copy: 'Set up Storybook in this project with sensible defaults.',
    },
  },
  play: async ({ canvasElement }) => {
    // A blue to pink border
    const { backgroundImage } = getComputedStyle(rootOf(canvasElement));
    await expect(backgroundImage).toContain('rgb(71, 145, 255)');
    await expect(backgroundImage).toContain('rgb(255, 71, 133)');
  },
});

const feedbackText =
  'How is this guide working for you? Tell us what helped and what got in the way.';

/** The teal of a feedback callout's button text in the light theme */
const feedbackButtonColor = 'rgb(15, 118, 110)';

export const Feedback = meta.story({
  args: { variant: 'feedback', children: feedbackText },
  play: async ({ canvasElement }) => {
    await expect(iconOf(canvasElement)).toBe('💬');
    // A teal outline on the page's own background
    const style = getComputedStyle(rootOf(canvasElement));
    await expect(style.borderTopColor).toBe('rgb(13, 148, 136)');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(style.backgroundImage).toBe('none');
  },
});

export const FeedbackWithLinkAction = meta.story({
  args: {
    variant: 'feedback',
    children: feedbackText,
    action: {
      label: 'Share feedback',
      event: 'share_feedback',
      href: 'https://github.com/storybookjs/storybook/discussions',
    },
  },
  play: async ({ canvas }) => {
    // A teal ghost button, not a solid one
    const link = canvas.getByRole('link', { name: 'Share feedback' });
    await expect(getComputedStyle(link).color).toBe(feedbackButtonColor);
    await expect(getComputedStyle(link).backgroundColor).toBe(
      'rgba(0, 0, 0, 0)',
    );
  },
});

// On narrow screens the action sits below the text
export const FeedbackWithLinkActionOnAPhone = meta.story({
  args: FeedbackWithLinkAction.input.args,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link', { name: 'Share feedback' });
    const root = rootOf(canvasElement).getBoundingClientRect();
    await expect(root.width).toBeLessThan(768);
    // As wide as its label, at the start of the line, like a copy action
    await expect(link.getBoundingClientRect().width).toBeLessThan(
      root.width / 2,
    );
    await expect(link.getBoundingClientRect().left).toBeLessThan(
      root.left + root.width / 4,
    );
  },
});

export const FeedbackWithCopyAction = meta.story({
  args: {
    variant: 'feedback',
    children: feedbackText,
    action: {
      label: 'Copy feedback template',
      event: 'copy_feedback_template',
      copy: 'What helped: … What got in the way: …',
    },
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', {
      name: 'Copy feedback template',
    });
    await expect(getComputedStyle(button).color).toBe(feedbackButtonColor);
    await userEvent.click(button);
    await expect(await canvas.findByRole('button', { name: 'Copied!' })).toBe(
      button,
    );
    await expect(getComputedStyle(button).color).toBe(feedbackButtonColor);
  },
});

export const FeedbackWithCustomIcon = meta.story({
  args: { variant: 'feedback', icon: '📝', children: feedbackText },
  play: async ({ canvasElement }) => {
    await expect(iconOf(canvasElement)).toBe('📝');
  },
});

export const Warning = meta.story({
  args: { variant: 'warning' },
});

export const WithTitle = meta.story({
  args: {
    variant: 'info',
    title: 'Heads up',
    children: 'Something important to read.',
  },
});

export const WithCustomIcon = meta.story({
  args: { icon: '🤖', children: 'AI-generated content ahead.' },
});

export const WithJsxChildren = meta.story({
  args: {
    variant: 'info',
    children: (
      <p>
        You can pass <strong>JSX</strong> as children, including{' '}
        <a href="https://storybook.js.org">links</a>.
      </p>
    ),
  },
});

export const WithCopyAction = meta.story({
  args: {
    icon: '🤖',
    children: 'Use this prompt with your AI assistant to scaffold a Storybook.',
    action: {
      label: 'Copy prompt',
      event: 'copy_storybook_prompt',
      copy: 'Set up Storybook in this project with sensible defaults.',
    },
  },
  play: async ({ canvas, step, userEvent }) => {
    await step(
      'clicking swaps to labelOnSuccess without moving the text',
      async () => {
        const text = canvas.getByText(
          'Use this prompt with your AI assistant to scaffold a Storybook.',
        );
        const button = canvas.getByRole('button', { name: 'Copy prompt' });
        const textBefore = text.getBoundingClientRect();
        const buttonBefore = button.getBoundingClientRect();
        await userEvent.click(button);
        await expect(
          await canvas.findByRole('button', { name: 'Copied!' }),
        ).toBe(button);
        const textAfter = text.getBoundingClientRect();
        const buttonAfter = button.getBoundingClientRect();
        await expect([textAfter.x, textAfter.width]).toEqual([
          textBefore.x,
          textBefore.width,
        ]);
        await expect(buttonAfter.x).toBe(buttonBefore.x);
        // The button fits its shorter label; its slot keeps the space
        await expect(buttonAfter.width).toBeLessThan(buttonBefore.width);
      },
    );
    await step('label reverts after the success window', async () => {
      await waitFor(
        async () => {
          await expect(
            canvas.getByRole('button', { name: 'Copy prompt' }),
          ).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
    });
  },
});

export const WithCopyActionOverrides = meta.story({
  args: {
    icon: '🤖',
    children: 'Use this prompt with your AI assistant to scaffold a Storybook.',
    action: {
      label: 'Copy command',
      labelOnSuccess: 'Got it!',
      icon: 'check',
      iconOnSuccess: 'copy',
      event: 'copy_storybook_prompt_overrides',
      copy: 'storybook init',
    },
  },
  play: async ({ canvas, step, userEvent }) => {
    await step('button starts with overridden label', async () => {
      await expect(
        canvas.getByRole('button', { name: 'Copy command' }),
      ).toBeInTheDocument();
    });
    await step('clicking shows overridden labelOnSuccess', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Copy command' }),
      );
      await expect(
        await canvas.findByRole('button', { name: 'Got it!' }),
      ).toBeInTheDocument();
    });
    await step('label reverts after the success window', async () => {
      await waitFor(
        async () => {
          await expect(
            canvas.getByRole('button', { name: 'Copy command' }),
          ).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
    });
  },
});

export const WithLongerSuccessLabel = meta.story({
  args: {
    variant: 'prompt',
    children: 'Paste this command in your terminal.',
    action: {
      label: 'Copy',
      labelOnSuccess: 'Copied to your clipboard',
      event: 'copy_command',
      copy: 'npx storybook@latest init',
    },
  },
  play: async ({ canvas, step, userEvent }) => {
    await step(
      'the slot is as wide as the longer label from the start',
      async () => {
        const text = canvas.getByText('Paste this command in your terminal.');
        const button = canvas.getByRole('button', { name: 'Copy' });
        const textBefore = text.getBoundingClientRect();
        const buttonBefore = button.getBoundingClientRect();
        await userEvent.click(button);
        await expect(
          await canvas.findByRole('button', {
            name: 'Copied to your clipboard',
          }),
        ).toBe(button);
        const textAfter = text.getBoundingClientRect();
        const buttonAfter = button.getBoundingClientRect();
        await expect([textAfter.x, textAfter.width]).toEqual([
          textBefore.x,
          textBefore.width,
        ]);
        await expect(buttonAfter.x).toBe(buttonBefore.x);
        await expect(buttonAfter.width).toBeGreaterThan(buttonBefore.width);
      },
    );
  },
});

export const WithLinkAction = meta.story({
  args: {
    variant: 'info',
    children: 'Read the migration guide before upgrading.',
    action: {
      label: 'Open guide',
      event: 'open_migration_guide',
      href: 'https://storybook.js.org/docs/migration-guide',
    },
  },
});

export const LongContent = meta.story({
  args: {
    variant: 'warning',
    title: 'Breaking change',
    children:
      'This API was removed in 9.0. To migrate, update your imports to use the new package and run the codemod. The codemod handles most cases automatically but you should review your test files manually.',
    action: {
      label: 'Copy codemod',
      event: 'copy_codemod',
      copy: 'npx storybook@latest migrate',
    },
  },
});
