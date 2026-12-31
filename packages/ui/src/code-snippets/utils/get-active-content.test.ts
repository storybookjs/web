import type { CodeSnippetsProps } from '@repo/utils';
import { describe, expect, it } from 'vitest';
import { getActiveContentTabs } from './get-active-content';

const filters = { languages: [], packageManagers: [] };

const getTabs = (content: CodeSnippetsProps[], activeRenderer: string) =>
  getActiveContentTabs({
    content,
    filters,
    activeLanguage: 'ts',
    activePackageManager: 'npm',
    activeRenderer,
  });

const titles = (result: ReturnType<typeof getTabs>) =>
  result.activeContentTabs?.map((item) => `${item.renderer ?? ''}: ${item.tabTitle ?? ''}`);

const previewSnippet: CodeSnippetsProps[] = [
  { renderer: 'common', language: 'ts', tabTitle: 'CSF 4', raw: 'definePreview' },
  { renderer: 'react', language: 'ts', tabTitle: 'CSF 3', raw: 'react' },
  { renderer: 'preact', language: 'ts', tabTitle: 'CSF 3', raw: 'preact' },
  { renderer: 'svelte', language: 'ts', tabTitle: 'CSF 3', raw: 'svelte' },
  { renderer: 'html', language: 'ts', tabTitle: 'CSF 3', raw: 'html' },
];

describe('getActiveContentTabs and CSF 4 support', () => {
  it('shows the common CSF 4 block for renderers that support CSF 4', () => {
    expect(titles(getTabs(previewSnippet, 'svelte'))).toEqual(['common: CSF 4', 'svelte: CSF 3']);
    expect(titles(getTabs(previewSnippet, 'react'))).toEqual(['common: CSF 4', 'react: CSF 3']);
  });

  it('hides the common CSF 4 block for renderers that do not support CSF 4', () => {
    expect(titles(getTabs(previewSnippet, 'preact'))).toEqual(['preact: CSF 3']);
    expect(titles(getTabs(previewSnippet, 'html'))).toEqual(['html: CSF 3']);
  });

  it('hides old "CSF Next" titles too', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'common', language: 'ts', tabTitle: 'CSF Next 🧪', raw: 'next' },
      { renderer: 'common', language: 'ts', tabTitle: 'CSF 3', raw: 'csf3' },
    ];
    expect(titles(getTabs(content, 'preact'))).toEqual(['common: CSF 3']);
  });

  it('keeps a renderer-specific CSF 4 block', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'common', language: 'ts', tabTitle: 'CSF 4', raw: 'common' },
      { renderer: 'preact', language: 'ts', tabTitle: 'CSF 4', raw: 'preact' },
    ];
    expect(titles(getTabs(content, 'preact'))).toEqual(['preact: CSF 4']);
  });

  it('shows a message, not code, when the snippet has only a common CSF 4 block', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'common', language: 'ts', tabTitle: 'CSF 4', raw: 'definePreview' },
    ];
    const result = getTabs(content, 'preact');
    expect(result.activeContentTabs).toBeNull();
    expect(result.error).toBe('This example uses CSF 4, which Preact does not support. Use CSF 3 instead.');
  });

  it('does not fall back to React CSF 4 code when only CSF 4 exists', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'common', language: 'ts', tabTitle: 'CSF 4', raw: 'common' },
      { renderer: 'react', language: 'ts', tabTitle: 'CSF 4', raw: 'react' },
    ];
    expect(getTabs(content, 'ember').activeContentTabs).toBeNull();
  });

  it('keeps common blocks without a CSF 4 tab title', () => {
    const content: CodeSnippetsProps[] = [{ renderer: 'common', language: 'ts', raw: 'definePreview' }];
    expect(titles(getTabs(content, 'preact'))).toEqual(['common: ']);
  });
});

describe('getActiveContentTabs fallback deduplication and language filtering', () => {
  const reactMultiLang: CodeSnippetsProps[] = [
    { renderer: 'react', language: 'js', tabTitle: 'CSF 3', raw: 'react-js-csf3' },
    { renderer: 'react', language: 'ts', tabTitle: 'CSF 3', raw: 'react-ts-csf3' },
    { renderer: 'react', language: 'js', tabTitle: 'CSF 4', raw: 'react-js-csf4' },
    { renderer: 'react', language: 'ts', tabTitle: 'CSF 4', raw: 'react-ts-csf4' },
  ];

  it('respects activeLanguage and avoids duplicate tabs when falling back to React', () => {
    const result = getActiveContentTabs({
      content: reactMultiLang,
      filters: {
        languages: [
          { id: 'js', title: 'JS' },
          { id: 'ts', title: 'TS' },
        ],
        packageManagers: [],
      },
      activeLanguage: 'ts',
      activePackageManager: null,
      activeRenderer: 'vue',
    });

    expect(result.activeContentTabs?.map((item) => `${item.language ?? ''}:${item.tabTitle ?? ''}`)).toEqual([
      'ts:CSF 3',
      'ts:CSF 4',
    ]);
    expect(result.error).toContain("This snippet doesn't exist for vue.");
  });

  it('respects activeLanguage in React fallback even when filters.languages is empty', () => {
    const result = getActiveContentTabs({
      content: reactMultiLang,
      filters,
      activeLanguage: 'js',
      activePackageManager: null,
      activeRenderer: 'vue',
    });

    expect(result.activeContentTabs?.map((item) => `${item.language ?? ''}:${item.tabTitle ?? ''}`)).toEqual([
      'js:CSF 3',
      'js:CSF 4',
    ]);
  });

  it('deduplicates tabTitle and respects activeLanguage when falling back without React content', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'angular', language: 'js', tabTitle: 'CSF 3', raw: 'angular-js' },
      { renderer: 'angular', language: 'ts', tabTitle: 'CSF 3', raw: 'angular-ts' },
      { renderer: 'svelte', language: 'ts', tabTitle: 'CSF 3', raw: 'svelte-ts' },
    ];

    const result = getActiveContentTabs({
      content,
      filters,
      activeLanguage: 'ts',
      activePackageManager: null,
      activeRenderer: 'vue',
    });

    expect(
      result.activeContentTabs?.map((item) => `${item.renderer ?? ''}:${item.language ?? ''}:${item.tabTitle ?? ''}`),
    ).toEqual(['angular:ts:CSF 3']);
    expect(result.error).toBe("This snippet doesn't exist for vue.");
  });

  it('deduplicates tabTitle in fallback when activeLanguage is null', () => {
    const result = getActiveContentTabs({
      content: reactMultiLang,
      filters,
      activeLanguage: null,
      activePackageManager: null,
      activeRenderer: 'vue',
    });

    expect(result.activeContentTabs?.map((item) => item.tabTitle)).toEqual(['CSF 3', 'CSF 4']);
  });

  it('still falls back to React when React only has js and another renderer has ts', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'react', language: 'js', tabTitle: 'CSF 3', raw: 'react-js' },
      { renderer: 'angular', language: 'ts', tabTitle: 'CSF 3', raw: 'angular-ts' },
    ];

    const result = getActiveContentTabs({
      content,
      filters: {
        languages: [
          { id: 'js', title: 'JS' },
          { id: 'ts', title: 'TS' },
        ],
        packageManagers: [],
      },
      activeLanguage: 'ts',
      activePackageManager: null,
      activeRenderer: 'react-native-web',
    });

    expect(
      result.activeContentTabs?.map((item) => `${item.renderer ?? ''}:${item.language ?? ''}:${item.tabTitle ?? ''}`),
    ).toEqual(['react:js:CSF 3']);
    expect(result.error).toBeNull();
  });

  it('preserves packageManager variants with the same tabTitle in fallback before activePackageManager filtering', () => {
    const content: CodeSnippetsProps[] = [
      { renderer: 'react', language: 'js', packageManager: 'npm', raw: 'npm-cmd' },
      { renderer: 'react', language: 'js', packageManager: 'yarn', raw: 'yarn-cmd' },
    ];

    const result = getActiveContentTabs({
      content,
      filters: {
        languages: [
          { id: 'js', title: 'JS' },
          { id: 'ts', title: 'TS' },
        ],
        packageManagers: [
          { id: 'npm', title: 'npm' },
          { id: 'yarn', title: 'yarn' },
        ],
      },
      activeLanguage: 'bash',
      activePackageManager: 'yarn',
      activeRenderer: 'vue',
    });

    expect(result.activeContentTabs?.map((item) => item.packageManager)).toEqual(['yarn']);
  });
});
