import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import {
  DiffIcon,
  MarkdownIcon,
  MDXIcon,
  SvelteIcon,
  VueIcon,
} from '../../code-snippets-wrapper/icons';
import { FigureContext } from './figure-provider';
import { Pre } from './pre';

const sample = `import { fn } from 'storybook/test';

export const Clicked = {
  args: { onClick: fn() },
};`;

/** Gives the block a title, as a fence's `title` does */
const withTitle = (title: string) =>
  function Titled(Story: () => ReactElement) {
    return (
      <FigureContext.Provider value={{ title, setTitle: () => {} }}>
        <Story />
      </FigureContext.Provider>
    );
  };

/** Expects the block's header to show `icon` */
async function expectIcon(canvasElement: HTMLElement, icon: ReactElement) {
  const expected = document.createElement('div');
  expected.innerHTML = renderToStaticMarkup(icon);
  await expect(canvasElement.querySelector('svg')?.outerHTML).toBe(
    expected.innerHTML,
  );
}

const meta = preview.meta({
  title: 'MDX/Pre',
  component: Pre,
  parameters: { layout: 'padded' },
});

export const TypeScript = meta.story({
  args: {
    'data-language': 'ts',
    raw: sample,
    children: <code>{sample}</code>,
  },
});

export const Shell = meta.story({
  args: {
    'data-language': 'sh',
    raw: 'npx storybook init',
    children: <code>npx storybook init</code>,
  },
});

const diff = `     steps:
-      - run: npm test
+      - run: npm run test-storybook`;

// A diff shows the diff icon whatever file it changes
export const Diff = meta.story({
  args: {
    'data-language': 'diff',
    raw: diff,
    children: <code>{diff}</code>,
  },
  decorators: [withTitle('ci.yml')],
  play: async ({ canvasElement }) => {
    await expectIcon(canvasElement, <DiffIcon />);
  },
});

const vueComponent = `<template>
  <button type="button" @click="onClick">{{ label }}</button>
</template>`;

// The file a block names picks its icon, even when its language says otherwise
export const VueFileInAnHtmlBlock = meta.story({
  args: {
    'data-language': 'html',
    raw: vueComponent,
    children: <code>{vueComponent}</code>,
  },
  decorators: [withTitle('src/components/Task.vue')],
  play: async ({ canvasElement }) => {
    await expectIcon(canvasElement, <VueIcon />);
  },
});

const svelteComponent = `<script>
  export let label = 'Button';
</script>

<button type="button" on:click>{label}</button>`;

// Without a file name, the language picks the icon
export const SvelteWithoutAFileName = meta.story({
  args: {
    'data-language': 'svelte',
    raw: svelteComponent,
    children: <code>{svelteComponent}</code>,
  },
  play: async ({ canvasElement }) => {
    await expectIcon(canvasElement, <SvelteIcon />);
  },
});

const readme = `# Design system

Run \`npm run storybook\` to browse the components.`;

export const Markdown = meta.story({
  args: {
    'data-language': 'md',
    raw: readme,
    children: <code>{readme}</code>,
  },
  decorators: [withTitle('README.md')],
  play: async ({ canvasElement }) => {
    await expectIcon(canvasElement, <MarkdownIcon />);
  },
});

const docs = `import { Meta } from '@storybook/addon-docs/blocks';

<Meta title="Introduction" />

# Introduction`;

export const MDX = meta.story({
  args: {
    'data-language': 'mdx',
    raw: docs,
    children: <code>{docs}</code>,
  },
  decorators: [withTitle('Introduction.mdx')],
  play: async ({ canvasElement }) => {
    await expectIcon(canvasElement, <MDXIcon />);
  },
});
