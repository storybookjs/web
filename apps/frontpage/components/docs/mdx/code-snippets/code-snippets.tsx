'use client';

import type { FC, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { getVersion, type CodeSnippetsProps, latestVersion } from '@repo/utils';
import {
  Button,
  CodeSnippets,
  mdxComponents,
  rendererSupportsCsf4,
} from '@repo/ui';
import { CloseIcon, InfoIcon } from '@storybook/icons';
import { useDocs } from '../../../../app/docs/provider';
import { buildPathWithVersion } from '../../../../lib/build-path-with-version';

const Link = mdxComponents.A;

interface CodeSnippetsClientProps {
  content: CodeSnippetsProps[] | null;
  copyEvent?: string;
  snippetPath?: string;
  variant?: "default" | "new-users";
}

function Error() {
  return (
    <div>
      <div>Oh no! We could not find the code you are looking for.</div>
      <div>
        Please use the feedback button on the bottom of this page to let us
        know.
      </div>
    </div>
  );
}

/**
 * For the framework docs pages, we coerce the active renderer to the relevant one for that framework.
 * We do this _without_ affecting the actual activeRenderer value.
 */
const getActiveRenderer = (activeRendererIn: string | null, pathname: string) => {
  // eslint-disable-next-line prefer-named-capture-group -- TODO: Enable via TS config changes
  const matches = /\/docs\/get-started\/frameworks\/([^/]+)/.exec(pathname);

  if (!matches) return activeRendererIn;

  const framework = matches[1];
  const frameworkOrRendererPortion = framework.replace(/-(?:vite|webpack5)/, '') as keyof typeof map;

  const map = {
    'nextjs': 'react',
    'react-native-web': 'react',
    'sveltekit': 'svelte',
    'tanstack-react': 'react',
    'vue3': 'vue',
  };

  return  map[frameworkOrRendererPortion] ?? frameworkOrRendererPortion;
}

function ActiveInfo({
  activeRenderer,
  activeTab,
  pathname,
}: {
  activeRenderer: string | null;
  activeTab: string | null;
  pathname: string;
}) {
  const {
    activeDismissals,
    setDismissals,
  } = useDocs();

  const slug: string[] = pathname ? pathname.replace('/docs/', '').split('/') : [];
  const activeVersion = getVersion(slug);

  function getVersionedPath(path: string) {
    return activeVersion.id === latestVersion.id
      ? path
      : buildPathWithVersion(path, activeVersion.inSlug ?? activeVersion.id);
  }

  const majorVersion = parseInt(activeVersion.id, 10);

  if (activeTab?.includes('CSF Next') && !activeDismissals?.includes('csf-next-info')) {
    return (
      <InfoBanner
        dismissLabel="Dismiss all CSF Next messages"
        onDismiss={() => {
          setDismissals('csf-next-info');
        }}
      >
        <Link href={getVersionedPath('/docs/api/csf/csf-next')} className="text-blue-500 hover:underline">Learn more about CSF Next</Link>
      </InfoBanner>
    );
  }

  if (
    majorVersion >= 11 &&
    activeTab?.includes('CSF 3') &&
    rendererSupportsCsf4(activeRenderer) &&
    !activeDismissals?.includes('csf-3-warning')
  ) {
    return (
      <InfoBanner
        dismissLabel="Dismiss all CSF 3 messages"
        onDismiss={() => {
          setDismissals('csf-3-warning');
        }}
      >
        CSF 3 is still supported in Storybook {activeVersion.id.split('.')[0]}, but no longer recommended. <Link href={getVersionedPath('/docs/writing-stories/csf/upgrade')} className="text-blue-500 hover:underline">Upgrade to CSF 4.</Link>
      </InfoBanner>
    );
  }
}

function InfoBanner({
  children,
  dismissLabel,
  onDismiss,
}: {
  children: ReactNode;
  dismissLabel: string;
  onDismiss: () => void;
}) {
  return (
    <div className="flex items-center gap-2 px-4 py-1 text-sm border-t border-zinc-300 dark:border-slate-700">
      <InfoIcon color="#029cfd" /> {/* color-blue-500, to match the link */}
      {children}
      <Button
        variant="ghost"
        size="md"
        className="ml-auto !text-slate-600 hover:!bg-slate-200 hover:!text-slate-900 dark:!text-slate-400 dark:hover:!bg-slate-800"
        onClick={onDismiss}
        type="button"
        aria-label={dismissLabel}
      >
        <CloseIcon />
      </Button>
    </div>
  );
}

export const CodeSnippetsClient: FC<CodeSnippetsClientProps> = ({
  content,
  copyEvent,
  snippetPath,
  variant = "default",
}) => {
  const {
    activeRenderer: activeRendererIn,
    activeLanguage,
    activePackageManager,
    activeSnippetTabs,
    setLanguage,
    setPackageManager,
    setSnippetTabs,
  } = useDocs();

  const pathname = usePathname();
  const activeRenderer = getActiveRenderer(activeRendererIn, pathname);

  return (
    <CodeSnippets
      content={content}
      preferences={{
        renderer: activeRenderer,
        language: activeLanguage,
        packageManager: activePackageManager,
        tabs: activeSnippetTabs ?? [],
      }}
      onLanguageChange={setLanguage}
      onPackageManagerChange={setPackageManager}
      onTabChange={setSnippetTabs}
      renderBottom={(activeTab) => <ActiveInfo {...{ activeRenderer, activeTab, pathname }} />}
      fallback={<Error />}
      copyEvent={copyEvent}
      snippetPath={snippetPath}
      variant={variant}
    />
  );
};
