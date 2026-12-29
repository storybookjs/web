import type { Tab } from '../tabs';
import { getTabVariants } from './get-tab-variants';

/** Finds the first available tab that matches a remembered tab preference */
export const getPreferredTab = (tabs: Tab[], preferences: string[]) => {
  let preferredTab: Tab | undefined;

  preferences.forEach((preference) => {
    const variants = getTabVariants(preference);
    preferredTab ??= tabs.find((tab) => tab.id === preference);
    preferredTab ??= tabs.find((tab) => variants.includes(tab.id));
    preferredTab ??= tabs.find((tab) =>
      variants.some((variant) => tab.id.includes(variant) || variant.includes(tab.id)),
    );
  });
  return preferredTab;
};

/**
 * Returns a tab id that exists in `tabs`. A remembered preference wins, then the current
 * selection if it is still available, then the first tab. Filters (renderer, language, package
 * manager) change the available tabs, so a selection can become stale.
 */
export const resolveActiveTab = ({
  tabs,
  activeTab,
  preferences,
}: {
  tabs: Tab[] | undefined;
  activeTab: string | null;
  preferences: string[] | null;
}): string | null => {
  if (!tabs || tabs.length === 0) return null;

  const preferredTab = preferences?.length ? getPreferredTab(tabs, preferences) : undefined;
  if (preferredTab) return preferredTab.id;

  if (activeTab && tabs.some((tab) => tab.id === activeTab)) return activeTab;

  return tabs[0].id;
};
