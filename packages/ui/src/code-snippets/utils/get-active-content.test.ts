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
