import type { CodeSnippetsProps } from '@repo/utils';

const block = (
  renderer: string,
  tabTitle: string,
  code: string,
): CodeSnippetsProps => ({
  language: 'ts',
  renderer,
  tabTitle,
  filename: '.storybook/preview.ts',
  raw: code,
  content: `<pre><code>${code}</code></pre>`,
});

/** Mirrors a preview snippet after storybookjs/storybook#38326: one common CSF 4 block, per-renderer CSF 3 blocks */
export const contentCSF4Common: CodeSnippetsProps[] = [
  block('common', 'CSF 4', "import { definePreview } from '@storybook/your-framework';"),
  block('react', 'CSF 3', "import type { Preview } from '@storybook/react-vite';"),
  block('preact', 'CSF 3', "import type { Preview } from '@storybook/preact-vite';"),
  block('svelte', 'CSF 3', "import type { Preview } from '@storybook/svelte-vite';"),
];

/** A snippet with only a common CSF 4 block */
export const contentCSF4CommonOnly: CodeSnippetsProps[] = [contentCSF4Common[0]];

/** React has CSF 4 and CSF 3 tabs; Svelte has differently named tabs (storybookjs/web#500) */
export const contentDifferentTabsPerRenderer: CodeSnippetsProps[] = [
  block('react', 'CSF 4', 'react csf 4 decorator'),
  block('react', 'CSF 3', 'react csf 3 decorator'),
  block('svelte', 'Preview', 'svelte preview decorator'),
  block('svelte', 'Layout component', 'svelte layout component'),
];
