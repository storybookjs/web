'use client';

import { cookiePackageManagerId } from '@repo/utils';
import { getCookie, setCookie } from 'cookies-next';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

interface SnippetPreferencesValue {
  /** The reader's package manager, or `null` before they have chosen one */
  packageManager: string | null;
  setPackageManager: (id: string) => void;
  /** Tab titles the reader picked, most recent first */
  tabs: string[];
  setTab: (id: string) => void;
}

const SnippetPreferencesContext = createContext<
  SnippetPreferencesValue | undefined
>(undefined);

/**
 * Holds the reader's code snippet choices. The package manager is kept in the
 * cookie the docs use, so a choice made on either site applies on both.
 */
export function SnippetPreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [activePackageManager, setActivePackageManager] = useState<
    string | null
  >(null);
  const [tabs, setTabs] = useState<string[]>([]);

  useEffect(() => {
    const saved = getCookie(cookiePackageManagerId);
    if (saved) setActivePackageManager(saved);
  }, []);

  const setPackageManager = (id: string) => {
    setActivePackageManager(id);
    setCookie(cookiePackageManagerId, id);
  };

  const setTab = (id: string) => {
    setTabs((prev) => [id, ...prev.filter((tab) => tab !== id)]);
  };

  return (
    <SnippetPreferencesContext.Provider
      value={{
        packageManager: activePackageManager,
        setPackageManager,
        tabs,
        setTab,
      }}
    >
      {children}
    </SnippetPreferencesContext.Provider>
  );
}

export function useSnippetPreferences(): SnippetPreferencesValue {
  const context = useContext(SnippetPreferencesContext);
  if (context === undefined) {
    throw new Error(
      'useSnippetPreferences must be used within a SnippetPreferencesProvider',
    );
  }
  return context;
}
