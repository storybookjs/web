import { useState, type ReactNode } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
import { DocsContext, useDocs } from '../../../../app/docs/provider';
import { CodeSnippetsClient } from './code-snippets';
import { content1 } from './mocked-data/content-1';
import { content2 } from './mocked-data/content-2';
import { content3 } from './mocked-data/content-3';
import { contentMultiTab } from './mocked-data/content-multiple-tabs';
import { contentMultiTabVue3Only } from './mocked-data/content-multiple-tabs-vue-3-only';
import { contentMultiTabVue3OnlySuffix } from './mocked-data/content-multiple-tabs-vue-3-only-suffix';
import { contentMultiTabVue2And3 } from './mocked-data/content-multiple-tabs-vue-2-and-3';
import { contentMultiTabVue2And3Suffix } from './mocked-data/content-multiple-tabs-vue-2-and-3-suffix';
import { contentCSFNext } from './mocked-data/content-csf-next';
import {
  contentCSF4Common,
  contentCSF4CommonOnly,
  contentDifferentTabsPerRenderer,
} from './mocked-data/content-csf-4-common';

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
    content: content1,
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

export const ContentOnly = meta.story({
  args: {},
});

export const PackageNPM = meta.story({
  args: {
    content: content1,
  },
});

export const PackageYARN = meta.story({
  args: {
    content: content1,
    activePackageManager: 'yarn',
  },
});

export const PackagePNPM = meta.story({
  args: {
    content: content1,
    activePackageManager: 'pnpm',
  },
});

export const ReactNoLanguage = meta.story({
  args: {
    content: content2,
    activeLanguage: null,
  },
});

export const ReactJS = meta.story({
  args: {
    content: content2,
  },
});

export const ReactTS = meta.story({
  args: {
    content: content2,
    activeLanguage: 'ts',
  },
});

export const AngularNoLanguage = meta.story({
  args: {
    content: content2,
    activeRenderer: 'angular',
    activeLanguage: null,
  },
});

export const ReactNativeWebFallbackToReact = meta.story({
  args: {
    content: content2,
    activeRenderer: 'react-native-web',
  },
});

export const MultipleTabs = meta.story({
  args: {
    content: contentMultiTab,
  },
});

export const MultipleTabsWithTabFromCookie = meta.story({
  args: {
    content: contentMultiTab,
    activeSnippetTabs: ['vite'],
  },
});

export const MultipleTabsVue3Only = meta.story({
  args: {
    content: contentMultiTabVue3Only,
    activeRenderer: 'vue',
  },
});

export const MultipleTabsVue3OnlySuffix = meta.story({
  args: {
    content: contentMultiTabVue3OnlySuffix,
    activeRenderer: 'vue',
  },
});

export const MultipleTabsVue2And3 = meta.story({
  args: {
    content: contentMultiTabVue2And3,
    activeRenderer: 'vue',
  },
});

export const MultipleTabsVue2And3Suffix = meta.story({
  args: {
    content: contentMultiTabVue2And3Suffix,
    activeRenderer: 'vue',
  },
});

export const CoerceTS49ToTS = meta.story({
  name: 'Coerce TS 4.9 language to TS snippet',
  args: {
    content: content2.filter((tab) => tab.language !== 'ts-4-9'),
    activeLanguage: 'ts-4-9',
  },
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

/** Renders renderer buttons above the snippet, so a play function can switch renderers */
function RendererSwitcher({
  renderers,
  children,
}: {
  renderers: string[];
  children: ReactNode;
}) {
  const docs = useDocs();
  const [activeRenderer, setActiveRenderer] = useState(docs.activeRenderer);
  return (
    <DocsContext.Provider value={{ ...docs, activeRenderer }}>
      <div className="flex gap-2 mb-4">
        {renderers.map((renderer) => (
          <button key={renderer} type="button" onClick={() => { setActiveRenderer(renderer); }}>
            Switch to {renderer}
          </button>
        ))}
      </div>
      {children}
    </DocsContext.Provider>
  );
}

export const CSF4ShownForSupportedRenderer = meta.story({
  name: 'CSF 4 shown for renderer that supports it',
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    content: contentCSF4Common,
    activeRenderer: 'svelte',
    activeLanguage: 'ts',
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('button', { name: 'CSF 4' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'CSF 3' })).toBeInTheDocument();
  },
});

export const CSF4HiddenForUnsupportedRenderer = meta.story({
  name: 'CSF 4 hidden for renderer that does not support it',
  parameters: {
    nextjs: { navigation: { pathname: '/docs/11/writing-stories' } },
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: contentCSF4Common,
    activeRenderer: 'preact',
    activeLanguage: 'ts',
    activeSnippetTabs: ['CSF 4'],
  },
  async play({ canvas }) {
    await expect(await canvas.findByText(/@storybook\/preact-vite/)).toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'CSF 4' })).not.toBeInTheDocument();
    await expect(canvas.queryByText(/definePreview/)).not.toBeInTheDocument();
    // Do not tell users to upgrade to CSF 4 when their renderer cannot use it
    await expect(canvas.queryByText(CSF3Message)).not.toBeInTheDocument();
  },
});

export const CSF4OnlyForUnsupportedRenderer = meta.story({
  name: 'CSF 4 only snippet for renderer that does not support it',
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    content: contentCSF4CommonOnly,
    activeRenderer: 'preact',
    activeLanguage: 'ts',
  },
  async play({ canvas }) {
    await expect(
      await canvas.findByText('This example uses CSF 4, which Preact does not support. Use CSF 3 instead.'),
    ).toBeInTheDocument();
    await expect(canvas.queryByText(/definePreview/)).not.toBeInTheDocument();
  },
});

export const SwitchFromCSF4ToUnsupportedRenderer = meta.story({
  name: 'Switch from CSF 4 to renderer that does not support it',
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    content: contentCSF4Common,
    activeRenderer: 'svelte',
    activeLanguage: 'ts',
    activeSnippetTabs: ['CSF 4'],
  },
  render: (args) => (
    <RendererSwitcher renderers={['svelte', 'preact']}>
      <CodeSnippetsClient {...args} />
    </RendererSwitcher>
  ),
  async play({ canvas, userEvent, step }) {
    await expect(await canvas.findByText(/definePreview/)).toBeInTheDocument();

    await step('Switch to Preact', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Switch to preact' }));
      await expect(await canvas.findByText(/@storybook\/preact-vite/)).toBeInTheDocument();
      await expect(canvas.queryByText(/could not find the code/)).not.toBeInTheDocument();
    });

    await step('Switch back to Svelte restores CSF 4', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Switch to svelte' }));
      await expect(await canvas.findByText(/definePreview/)).toBeInTheDocument();
    });
  },
});

export const SwitchToRendererWithDifferentTabs = meta.story({
  name: 'Switch to renderer with different tab names',
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    content: contentDifferentTabsPerRenderer,
    activeRenderer: 'react',
    activeLanguage: 'ts',
    activeSnippetTabs: ['CSF 4'],
  },
  render: (args) => (
    <RendererSwitcher renderers={['react', 'svelte']}>
      <CodeSnippetsClient {...args} />
    </RendererSwitcher>
  ),
  async play({ canvas, userEvent, step }) {
    await expect(await canvas.findByText('react csf 4 decorator')).toBeInTheDocument();

    await step('Switch to Svelte shows its first tab', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Switch to svelte' }));
      await expect(await canvas.findByText('svelte preview decorator')).toBeInTheDocument();
      await expect(canvas.getByRole('button', { name: 'Layout component' })).toBeInTheDocument();
    });

    await step('Switch back to React restores CSF 4', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Switch to react' }));
      await expect(await canvas.findByText('react csf 4 decorator')).toBeInTheDocument();
    });
  },
});

export const NoRenderer = meta.story({
  args: {
    content: content2,
    activeRenderer: 'ember',
  },
});

export const ContentUndefined = meta.story({
  args: {
    content: content3,
  },
});
