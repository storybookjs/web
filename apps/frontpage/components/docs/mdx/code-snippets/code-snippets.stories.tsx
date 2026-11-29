import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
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
