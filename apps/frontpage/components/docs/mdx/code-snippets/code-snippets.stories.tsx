import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
import type { CodeSnippetsProps } from '@repo/utils';
import { DocsContext } from '../../../../app/docs/provider';
import { CodeSnippetsClient } from './code-snippets';
import { contentCSFNext } from './mocked-data/content-csf-next';

const meta = preview.meta({
  title: 'Docs/MDX/CodeSnippets',
  component: CodeSnippetsClient,
  tags: ['autodocs'],
  argTypes: {
    content: {
      control: {
        type: 'object',
      },
    },
    ...({
      activeRenderer: {
        control: 'select',
        options: [
          'react',
          'vue',
          'angular',
          'web-components',
          'react-native-web',
          'ember',
          'html',
          'svelte',
          'preact',
          'qwik',
          'solid',
        ],
      },
      activeLanguage: {
        control: 'radio',
        options: ['js', 'ts', 'ts-4-9'],
      },
      activePackageManager: {
        control: 'radio',
        options: ['npm', 'npx', 'yarn', 'pnpm'],
      },
    } as Record<string, unknown>),
  },
  args: {
    activeRenderer: 'react',
    activeLanguage: 'js',
    activePackageManager: 'npm',
    activeSnippetTabs: [],
    activeDismissals: [],
    content: contentCSFNext,
  },
  decorators: [
    (Story, { args }) => {
      const [_, setArgs] = useArgs();
      return (
        <DocsContext.Provider
          value={{
            ...args,
            setLanguage: fn()
              .mockName('setLanguage')
              .mockImplementation((id) => {
                setArgs({ activeLanguage: id });
              }),
            setPackageManager: fn()
              .mockName('setPackageManager')
              .mockImplementation((id) => {
                setArgs({ activePackageManager: id });
              }),
            setRenderer: fn()
              .mockName('setRenderer')
              .mockImplementation((id) => {
                setArgs({ activeRenderer: id });
              }),
            setSnippetTabs: fn()
              .mockName('setSnippetTabs')
              .mockImplementation((id) => {
                setArgs({ activeSnippetTabs: [id] });
              }),
            setDismissals: fn()
              .mockName('setDismissals')
              .mockImplementation((id) => {
                setArgs({ activeDismissals: [id] });
              }),
          }}
        >
          <Story />
        </DocsContext.Provider>
      );
    },
  ],
});

export const CSFNextInfo = meta.story({
  args: {
    content: contentCSFNext,
    activeRenderer: 'react',
    activeSnippetTabs: ['CSF Next 🧪'],
  },
});

export const CSFNextInfoDismissed = meta.story({
  parameters: {
    nextjs: { navigation: { pathname: '/docs/11/writing-stories' } },
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: contentCSFNext,
    activeRenderer: 'react',
    activeSnippetTabs: ['CSF Next 🧪'],
    activeDismissals: ['csf-next-info'],
  },
  async play({ canvas }) {
    await canvas.findByRole('button', { name: 'CSF Next 🧪' });
    await expect(canvas.queryByText('Learn more about CSF Next')).not.toBeInTheDocument();
  },
});

const CSF3Message = /^CSF 3 is still supported/;

export const CSF3Info = meta.story({
  parameters: {
    nextjs: { navigation: { pathname: '/docs/11/writing-stories' } },
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: contentCSFNext,
    activeRenderer: 'react',
    activeSnippetTabs: ['CSF 3'],
  },
  async play({ canvas }) {
    await expect(await canvas.findByText(CSF3Message)).toBeInTheDocument();
  },
});

export const CSF3InfoBefore11 = meta.story({
  name: 'CSF 3 info hidden before 11',
  parameters: {
    nextjs: { navigation: { pathname: '/docs/10/writing-stories' } },
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: contentCSFNext,
    activeRenderer: 'react',
    activeSnippetTabs: ['CSF 3'],
  },
  async play({ canvas }) {
    await canvas.findByRole('button', { name: 'CSF 3' });
    await expect(canvas.queryByText(CSF3Message)).not.toBeInTheDocument();
  },
});

export const CSF3InfoDismissed = meta.story({
  parameters: {
    nextjs: { navigation: { pathname: '/docs/11/writing-stories' } },
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: contentCSFNext,
    activeRenderer: 'react',
    activeSnippetTabs: ['CSF 3'],
    activeDismissals: ['csf-3-warning'],
  },
  async play({ canvas }) {
    await canvas.findByRole('button', { name: 'CSF 3' });
    await expect(canvas.queryByText(CSF3Message)).not.toBeInTheDocument();
  },
});

/** A CSF 3 snippet for a renderer whose frameworks lack `definePreview`, so it cannot use CSF 4 */
const contentPreactCSF3: CodeSnippetsProps[] = [
  {
    language: 'ts',
    renderer: 'preact',
    tabTitle: 'CSF 3',
    filename: '.storybook/preview.ts',
    raw: "import type { Preview } from '@storybook/preact-vite';",
    content: "<pre><code>import type { Preview } from '@storybook/preact-vite';</code></pre>",
  },
];

export const CSF3InfoHiddenForUnsupportedRenderer = meta.story({
  name: 'CSF 3 info hidden for renderer that does not support CSF 4',
  parameters: {
    nextjs: { navigation: { pathname: '/docs/11/writing-stories' } },
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: contentPreactCSF3,
    activeRenderer: 'preact',
    activeLanguage: 'ts',
    activeSnippetTabs: ['CSF 3'],
  },
  async play({ canvas }) {
    await expect(await canvas.findByText(/@storybook\/preact-vite/)).toBeInTheDocument();
    // Do not tell users to upgrade to CSF 4 when their renderer cannot use it
    await expect(canvas.queryByText(CSF3Message)).not.toBeInTheDocument();
  },
});
