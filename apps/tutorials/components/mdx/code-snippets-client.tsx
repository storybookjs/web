'use client';

import { CodeSnippets } from '@repo/ui';
import type { CodeSnippetsProps } from '@repo/utils';
import { useSnippetPreferences } from '../snippet-preferences';
import { pickPackageManager } from './pick-package-manager';

interface CodeSnippetsClientProps {
  /** One highlighted variant per package manager */
  content: CodeSnippetsProps[];
}

/** Tutorial snippets vary by package manager only, never by language */
function ignoreLanguageChange() {
  // There is no language dropdown to respond to
}

export function CodeSnippetsClient({ content }: CodeSnippetsClientProps) {
  const { packageManager, setPackageManager, tabs, setTab } =
    useSnippetPreferences();

  const offered = content.flatMap((item) =>
    item.packageManager ? [item.packageManager] : [],
  );

  return (
    <CodeSnippets
      content={content}
      onLanguageChange={ignoreLanguageChange}
      onPackageManagerChange={setPackageManager}
      onTabChange={setTab}
      preferences={{
        renderer: null,
        language: null,
        packageManager: pickPackageManager(offered, packageManager),
        tabs,
      }}
    />
  );
}
