'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { InfoIcon } from '@storybook/icons';
import type { CodeSnippetsProps } from '@repo/utils';
import { CodeSnippetsWrapper } from '../code-snippets-wrapper/wrapper';
import { getFilters } from './utils/get-filters';
import {
  getActiveContentTabs,
  getActiveContent,
} from './utils/get-active-content';
import { Dropdown } from './dropdown';
import { transformVueTabTitle } from './utils/transform-vue-tab-title';
import { getTabVariants } from './utils/get-tab-variants';
import { type Tab, Tabs } from './tabs';

/** The reader's snippet choices, shared by every snippet on the page */
export interface SnippetPreferences {
  renderer: string | null;
  language: string | null;
  packageManager: string | null;
  /** Remembered tab titles, most recent first */
  tabs: string[];
}

export interface CodeSnippetsViewProps {
  /** Every variant of the snippet, one per renderer, language, package manager and tab */
  content: CodeSnippetsProps[] | null;
  preferences: SnippetPreferences;
  onLanguageChange: (id: string) => void;
  onPackageManagerChange: (id: string) => void;
  /**
   * Called when the reader picks a tab. The snippet shows that tab, and the caller must put
   * `id` at the front of `preferences.tabs`: otherwise a remembered tab that matches one of
   * the snippet's tabs takes over again.
   */
  onTabChange: (id: string) => void;
  /** Rendered below the code, for the tab that is showing */
  renderBottom?: (activeTab: string | null) => ReactNode;
  /** Shown in place of the code when there is no content to show */
  fallback?: ReactNode;
  /** An extra analytics event to send when the reader copies the code */
  copyEvent?: string;
  /** Identifies the snippet in analytics events */
  snippetPath?: string;
  variant?: 'default' | 'new-users';
}

const getInitialTab = (
  tabs: Tab[],
  activeSnippetTabs: string[],
): Tab | undefined => {
  let initialTab: Tab | undefined;

  activeSnippetTabs.forEach((localTab) => {
    const variants = getTabVariants(localTab);
    initialTab ??= tabs.find((tab) => tab.id === localTab);
    initialTab ??= tabs.find((tab) => variants.includes(tab.id));
    initialTab ??= tabs.find((tab) =>
      variants.some(
        (variant) => tab.id.includes(variant) || variant.includes(tab.id),
      ),
    );
  });
  return initialTab;
};

const getIconLanguage = (
  snippet: CodeSnippetsProps | null,
): 'js' | 'ts' | 'sh' | null => {
  if (snippet?.packageManager) return 'sh';
  if (!snippet?.language) return null;
  return ['ts', 'ts-4-9'].includes(snippet.language) ? 'ts' : 'js';
};

/**
 * A code snippet with a variant per renderer, language, package manager and tab. Shows the
 * variant that matches the reader's preferences, with tabs and dropdowns to change them.
 */
export function CodeSnippets({
  content,
  preferences,
  onLanguageChange,
  onPackageManagerChange,
  onTabChange,
  renderBottom,
  fallback,
  copyEvent,
  snippetPath,
  variant = 'default',
}: CodeSnippetsViewProps): JSX.Element {
  const {
    renderer: activeRenderer,
    language: activeLanguage,
    packageManager: activePackageManager,
    tabs: activeSnippetTabs,
  } = preferences;
  const [activeTab, setActiveTab] = useState<Tab['id'] | null>(null);

  // Get filters - If preformatted text, we don't need filters
  const filters = getFilters({ content: content ?? [], activeRenderer });

  const handleTabChange = (id: string): void => {
    setActiveTab(id);
    onTabChange(id);
  };

  // Get possible tabs and their content
  const { activeContentTabs, error: errorTabs } = getActiveContentTabs({
    content: content ?? [],
    filters,
    activeLanguage,
    activePackageManager,
    activeRenderer,
  });

  const tabs = activeContentTabs
    ?.filter((item) => Boolean(item.tabTitle))
    .map((item) => {
      let tabTitle = item.tabTitle;
      if (tabTitle && activeRenderer === 'vue') {
        tabTitle = transformVueTabTitle(tabTitle, activeContentTabs);
      }
      return {
        id: item.tabTitle,
        title: tabTitle,
      };
    }) as Tab[] | undefined;

  useEffect(() => {
    if (
      activeLanguage &&
      activePackageManager &&
      activeRenderer &&
      tabs &&
      tabs.length > 0
    ) {
      const initialTab =
        activeSnippetTabs.length > 0
          ? getInitialTab(tabs, activeSnippetTabs)
          : undefined;
      if (initialTab) {
        setActiveTab(initialTab.id);
      } else if (!activeTab) {
        setActiveTab(tabs[0].id);
      }
    } else if (tabs && tabs.length === 0 && activeTab) {
      setActiveTab(null);
    }
  }, [
    activeTab,
    tabs,
    activeLanguage,
    activePackageManager,
    activeRenderer,
    activeSnippetTabs,
  ]);

  if (!content) return <CodeSnippetsWrapper>{fallback}</CodeSnippetsWrapper>;

  // Get active snippet content
  const { activeContent, error: errorActiveContent } = getActiveContent({
    activeContentTabs,
    content,
    filters,
    activeLanguage,
    activePackageManager,
    activeRenderer,
    activeTab,
  });

  const error = errorTabs ?? errorActiveContent;

  return (
    <CodeSnippetsWrapper
      copy={activeContent?.raw ?? ''}
      top={
        tabs && tabs.length > 1 ? (
          <Tabs
            activeTab={activeTab}
            onTabChange={handleTabChange}
            tabs={tabs}
          />
        ) : null
      }
      bottom={renderBottom?.(activeTab)}
      options={
        <>
          {filters.languages.length > 1 ? (
            <Dropdown
              action={onLanguageChange}
              activeId={activeContent?.language ?? ''}
              list={filters.languages}
              type="language"
            />
          ) : null}
          {filters.packageManagers.length > 1 ? (
            <Dropdown
              action={onPackageManagerChange}
              activeId={activeContent?.packageManager ?? ''}
              list={filters.packageManagers}
              type="packageManager"
            />
          ) : null}
        </>
      }
      title={activeContent?.filename ?? ''}
      iconLanguage={getIconLanguage(activeContent)}
      copyEvent={copyEvent}
      snippetPath={snippetPath}
      variant={variant}
    >
      {activeContent?.content ? (
        <>
          {error ? (
            <div className="ui-flex ui-items-center ui-gap-2 ui-px-4 ui-py-3 ui-mb-4 ui-text-orange-900 ui-bg-orange-100 ui-border ui-border-orange-300 ui-rounded dark:ui-border-orange-800 dark:ui-bg-orange-950 dark:ui-text-orange-400">
              <InfoIcon />
              {error}
            </div>
          ) : null}
          <section
            dangerouslySetInnerHTML={{
              __html: activeContent.content,
            }}
          />
        </>
      ) : (
        fallback
      )}
    </CodeSnippetsWrapper>
  );
}
