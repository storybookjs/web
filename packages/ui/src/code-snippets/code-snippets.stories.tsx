import { useEffect, useState } from 'react';
import { expect, fn, screen, waitFor } from 'storybook/test';
import preview from '../../.storybook/preview';
import {
  CodeSnippets,
  type CodeSnippetsViewProps,
  type SnippetPreferences,
} from './code-snippets';
import { content1 } from './mocked-data/content-1';
import { content2 } from './mocked-data/content-2';
import { content3 } from './mocked-data/content-3';
import { contentMultiTab } from './mocked-data/content-multiple-tabs';
import { contentMultiTabVue3Only } from './mocked-data/content-multiple-tabs-vue-3-only';
import { contentMultiTabVue3OnlySuffix } from './mocked-data/content-multiple-tabs-vue-3-only-suffix';
import { contentMultiTabVue2And3 } from './mocked-data/content-multiple-tabs-vue-2-and-3';
import { contentMultiTabVue2And3Suffix } from './mocked-data/content-multiple-tabs-vue-2-and-3-suffix';
import { contentPackageManagers } from './mocked-data/content-package-managers';
import {
  contentCSF4Common,
  contentCSF4CommonOnly,
  contentDifferentTabsPerRenderer,
} from './mocked-data/content-csf-4-common';

const preferences: SnippetPreferences = {
  renderer: 'react',
  language: 'js',
  packageManager: 'npm',
  tabs: [],
};

const withPreferences = (
  overrides: Partial<SnippetPreferences>,
): SnippetPreferences => ({ ...preferences, ...overrides });

const fallbackText = 'We could not find the code you are looking for.';

/**
 * Holds the preferences the way an app does. With `renderers`, also shows a button per renderer,
 * so a play function can switch renderers.
 */
function StatefulCodeSnippets({
  renderers,
  ...args
}: CodeSnippetsViewProps & { renderers?: string[] }): JSX.Element {
  const [current, setCurrent] = useState(args.preferences);
  useEffect(() => {
    setCurrent(args.preferences);
  }, [args.preferences]);
  return (
    <>
      {renderers ? (
        <div className="ui-mb-4 ui-flex ui-gap-2">
          {renderers.map((renderer) => (
            <button
              key={renderer}
              type="button"
              onClick={() => {
                setCurrent((prev) => ({ ...prev, renderer }));
              }}
            >
              Switch to {renderer}
            </button>
          ))}
        </div>
      ) : null}
      <CodeSnippets
        {...args}
        preferences={current}
        onLanguageChange={(id) => {
          args.onLanguageChange(id);
          setCurrent((prev) => ({ ...prev, language: id }));
        }}
        onPackageManagerChange={(id) => {
          args.onPackageManagerChange(id);
          setCurrent((prev) => ({ ...prev, packageManager: id }));
        }}
        onTabChange={(id) => {
          args.onTabChange(id);
          setCurrent((prev) => ({
            ...prev,
            tabs: [id, ...prev.tabs.filter((tab) => tab !== id)],
          }));
        }}
      />
    </>
  );
}

const meta = preview.meta({
  title: 'CodeSnippets',
  component: CodeSnippets,
  tags: ['autodocs'],
  args: {
    content: content1,
    preferences,
    onLanguageChange: fn(),
    onPackageManagerChange: fn(),
    onTabChange: fn(),
    fallback: <p>{fallbackText}</p>,
  },
  // Holds the preferences the way an app does, so choosing a language, package manager or tab
  // updates the snippet. Editing the `preferences` control starts again from the new value.
  render: (args) => <StatefulCodeSnippets {...args} />,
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
    preferences: withPreferences({ packageManager: 'yarn' }),
  },
});

export const PackagePNPM = meta.story({
  args: {
    content: content1,
    preferences: withPreferences({ packageManager: 'pnpm' }),
  },
});

export const PackageManagerOnly = meta.story({
  args: {
    content: contentPackageManagers,
  },
  async play({ args, canvas, canvasElement, userEvent }) {
    await expect(canvasElement).toHaveTextContent(
      'npm install --save-dev @storybook/addon-a11y',
    );
    const dropdown = canvas.getByRole('button', { name: 'npm' });
    const copy = canvas.getByRole('button', { name: 'Copy' });
    const tabButtons = canvas
      .getAllByRole('button')
      .filter((button) => button !== dropdown && button !== copy);
    await expect(tabButtons).toHaveLength(0);

    await userEvent.click(dropdown);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'pnpm' }));
    await expect(args.onPackageManagerChange).toHaveBeenCalledWith('pnpm');
    await waitFor(() =>
      expect(canvasElement).toHaveTextContent(
        'pnpm add --save-dev @storybook/addon-a11y',
      ),
    );
  },
});

export const ReactNoLanguage = meta.story({
  args: {
    content: content2,
    preferences: withPreferences({ language: null }),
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
    preferences: withPreferences({ language: 'ts' }),
  },
});

export const AngularNoLanguage = meta.story({
  args: {
    content: content2,
    preferences: withPreferences({ renderer: 'angular', language: null }),
  },
});

export const ReactNativeWebFallbackToReact = meta.story({
  args: {
    content: content2,
    preferences: withPreferences({ renderer: 'react-native-web' }),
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
    preferences: withPreferences({ tabs: ['vite'] }),
  },
});

export const MultipleTabsVue3Only = meta.story({
  args: {
    content: contentMultiTabVue3Only,
    preferences: withPreferences({ renderer: 'vue' }),
  },
});

export const MultipleTabsVue3OnlySuffix = meta.story({
  args: {
    content: contentMultiTabVue3OnlySuffix,
    preferences: withPreferences({ renderer: 'vue' }),
  },
});

export const MultipleTabsVue2And3 = meta.story({
  args: {
    content: contentMultiTabVue2And3,
    preferences: withPreferences({ renderer: 'vue' }),
  },
});

export const MultipleTabsVue2And3Suffix = meta.story({
  args: {
    content: contentMultiTabVue2And3Suffix,
    preferences: withPreferences({ renderer: 'vue' }),
  },
});

export const BottomForActiveTab = meta.story({
  args: {
    content: contentMultiTab,
    renderBottom: (activeTab) => (
      <p className="ui-px-4 ui-py-1 ui-text-sm">{`Showing ${activeTab ?? 'no tab'}`}</p>
    ),
  },
  async play({ args, canvas, userEvent }) {
    await expect(await canvas.findByText('Showing node-env')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'vite-env' }));
    await expect(args.onTabChange).toHaveBeenCalledWith('vite-env');
    await expect(await canvas.findByText('Showing vite-env')).toBeInTheDocument();
  },
});

export const CoerceTS49ToTS = meta.story({
  name: 'Coerce TS 4.9 language to TS snippet',
  args: {
    content: content2.filter((tab) => tab.language !== 'ts-4-9'),
    preferences: withPreferences({ language: 'ts-4-9' }),
  },
});

export const NoRenderer = meta.story({
  args: {
    content: content2,
    preferences: withPreferences({ renderer: 'ember' }),
  },
});

export const ContentUndefined = meta.story({
  args: {
    content: content3,
  },
  async play({ canvas }) {
    await expect(canvas.getByText(/This snippet doesn't exist for/)).toBeInTheDocument();
  },
});

export const NoContent = meta.story({
  args: {
    content: null,
  },
  async play({ canvas }) {
    await expect(canvas.getByText(fallbackText)).toBeInTheDocument();
  },
});

export const CSF4ShownForSupportedRenderer = meta.story({
  name: 'CSF 4 shown for renderer that supports it',
  args: {
    content: contentCSF4Common,
    preferences: withPreferences({ renderer: 'svelte', language: 'ts' }),
  },
  async play({ canvas }) {
    await expect(
      await canvas.findByRole('button', { name: 'CSF 4' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'CSF 3' }),
    ).toBeInTheDocument();
  },
});

export const CSF4HiddenForUnsupportedRenderer = meta.story({
  name: 'CSF 4 hidden for renderer that does not support it',
  args: {
    content: contentCSF4Common,
    preferences: withPreferences({
      renderer: 'preact',
      language: 'ts',
      tabs: ['CSF 4'],
    }),
  },
  async play({ canvas }) {
    await expect(
      await canvas.findByText(/@storybook\/preact-vite/),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole('button', { name: 'CSF 4' }),
    ).not.toBeInTheDocument();
    await expect(canvas.queryByText(/definePreview/)).not.toBeInTheDocument();
  },
});

export const CSF4OnlyForUnsupportedRenderer = meta.story({
  name: 'CSF 4 only snippet for renderer that does not support it',
  args: {
    content: contentCSF4CommonOnly,
    preferences: withPreferences({ renderer: 'preact', language: 'ts' }),
  },
  async play({ canvas }) {
    await expect(
      await canvas.findByText(
        'This example uses CSF 4, which Preact does not support. Use CSF 3 instead.',
      ),
    ).toBeInTheDocument();
    await expect(canvas.queryByText(/definePreview/)).not.toBeInTheDocument();
  },
});

export const SwitchFromCSF4ToUnsupportedRenderer = meta.story({
  name: 'Switch from CSF 4 to renderer that does not support it',
  args: {
    content: contentCSF4Common,
    preferences: withPreferences({
      renderer: 'svelte',
      language: 'ts',
      tabs: ['CSF 4'],
    }),
  },
  render: (args) => (
    <StatefulCodeSnippets {...args} renderers={['svelte', 'preact']} />
  ),
  async play({ canvas, userEvent, step }) {
    await expect(await canvas.findByText(/definePreview/)).toBeInTheDocument();

    await step('Switch to Preact', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Switch to preact' }),
      );
      await expect(
        await canvas.findByText(/@storybook\/preact-vite/),
      ).toBeInTheDocument();
      await expect(canvas.queryByText(fallbackText)).not.toBeInTheDocument();
    });

    await step('Switch back to Svelte restores CSF 4', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Switch to svelte' }),
      );
      await expect(
        await canvas.findByText(/definePreview/),
      ).toBeInTheDocument();
    });
  },
});

export const SwitchToRendererWithDifferentTabs = meta.story({
  name: 'Switch to renderer with different tab names',
  args: {
    content: contentDifferentTabsPerRenderer,
    preferences: withPreferences({
      renderer: 'react',
      language: 'ts',
      tabs: ['CSF 4'],
    }),
  },
  render: (args) => (
    <StatefulCodeSnippets {...args} renderers={['react', 'svelte']} />
  ),
  async play({ canvas, userEvent, step }) {
    await expect(
      await canvas.findByText('react csf 4 decorator'),
    ).toBeInTheDocument();

    await step('Switch to Svelte shows its first tab', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Switch to svelte' }),
      );
      await expect(
        await canvas.findByText('svelte preview decorator'),
      ).toBeInTheDocument();
      await expect(
        canvas.getByRole('button', { name: 'Layout component' }),
      ).toBeInTheDocument();
    });

    await step('Switch back to React restores CSF 4', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Switch to react' }),
      );
      await expect(
        await canvas.findByText('react csf 4 decorator'),
      ).toBeInTheDocument();
    });
  },
});
