import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import { CodeSnippetsWrapper } from './wrapper';

const sampleCode = (
  <pre>
    <code>{`import { Meta } from '@storybook/nextjs-vite';

export default { title: 'Button' } satisfies Meta;`}</code>
  </pre>
);

const meta = preview.meta({
  title: 'CodeSnippetsWrapper',
  component: CodeSnippetsWrapper,
  parameters: {
    layout: 'padded',
  },
  args: {
    children: sampleCode,
    copy: 'npm install --save-dev @storybook/react',
    title: 'Button.stories.tsx',
  },
});

export const Default = meta.story();

export const TypeScript = meta.story({
  args: { iconLanguage: 'ts', title: 'Button.stories.ts' },
});

export const Shell = meta.story({
  args: {
    iconLanguage: 'sh',
    title: 'Terminal',
    children: (
      <pre>
        <code>npx storybook@latest init</code>
      </pre>
    ),
  },
});

export const Diff = meta.story({
  args: {
    iconLanguage: 'diff',
    title: 'ci.yml',
    children: (
      <pre>
        <code>{`     steps:
-      - run: npm test
+      - run: npm run test-storybook`}</code>
      </pre>
    ),
  },
});

export const Markdown = meta.story({
  args: {
    iconLanguage: 'md',
    title: 'README.md',
    children: (
      <pre>
        <code>{`# Design system

Run \`npm run storybook\` to browse the components.`}</code>
      </pre>
    ),
  },
});

export const MDX = meta.story({
  args: {
    iconLanguage: 'mdx',
    title: 'Introduction.mdx',
    children: (
      <pre>
        <code>{`<Meta title="Introduction" />

# Introduction`}</code>
      </pre>
    ),
  },
});

export const Vue = meta.story({
  args: {
    iconLanguage: 'vue',
    title: 'Task.vue',
    children: (
      <pre>
        <code>{`<template>
  <button type="button" @click="onClick">{{ label }}</button>
</template>`}</code>
      </pre>
    ),
  },
});

export const Svelte = meta.story({
  args: {
    iconLanguage: 'svelte',
    title: 'Task.svelte',
    children: (
      <pre>
        <code>{`<button type="button" on:click>{label}</button>`}</code>
      </pre>
    ),
  },
});

export const NoTitle = meta.story({
  args: { title: undefined },
});

export const NoIcon = meta.story({
  args: { iconLanguage: null },
});

export const WithoutCopy = meta.story({
  args: { copy: undefined },
});

export const WithOptions = meta.story({
  args: {
    options: <span className="ui-text-xs ui-text-slate-500">v8.0+</span>,
  },
});

export const WithTopAndBottom = meta.story({
  args: {
    top: <div className="ui-text-sm ui-font-bold">Recommended setup</div>,
    bottom: (
      <div className="ui-border-t ui-border-zinc-300 ui-px-5 ui-py-2 ui-text-xs ui-text-slate-500 dark:ui-border-slate-700">
        Tip: run with --quiet to suppress warnings.
      </div>
    ),
  },
});

export const NewUsersVariant = meta.story({
  args: { variant: 'new-users' },
});

export const RightToLeft = meta.story({
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const wrapperRoot =
      canvasElement.querySelector('[dir="rtl"]')?.firstElementChild;
    await expect(wrapperRoot).toHaveAttribute('dir', 'ltr');
  },
});
