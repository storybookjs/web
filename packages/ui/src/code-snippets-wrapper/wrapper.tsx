'use client';

import type { ReactNode } from 'react';
import { useAnalytics } from '@repo/utils/analytics';
import {
  DiffIcon,
  JSIcon,
  MarkdownIcon,
  MDXIcon,
  ShellIcon,
  SvelteIcon,
  TSIcon,
  VueIcon,
} from './icons';
import { Copy } from './copy';

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- With an interface, we get this error in ./index: https://github.com/microsoft/TypeScript/issues/5711
type CodeSnippetsWrapperProps = {
  children: ReactNode;
  copy?: ReactNode;
  iconLanguage?: IconLanguage | null;
  options?: ReactNode;
  title?: string;
  top?: ReactNode;
  bottom?: ReactNode;
  copyEvent?: string;
  snippetPath?: string;
  variant?: 'default' | 'new-users';
};

const languageIcons = {
  js: <JSIcon />,
  ts: <TSIcon />,
  sh: <ShellIcon />,
  diff: <DiffIcon />,
  md: <MarkdownIcon />,
  mdx: <MDXIcon />,
  vue: <VueIcon />,
  svelte: <SvelteIcon />,
};

/** A language or file type that code snippets show an icon for */
export type IconLanguage = keyof typeof languageIcons;

export function CodeSnippetsWrapper({
  children,
  copy,
  iconLanguage = 'js',
  options,
  title,
  top,
  bottom,
  copyEvent,
  snippetPath,
  variant = 'default',
}: CodeSnippetsWrapperProps): JSX.Element {
  const track = useAnalytics();

  return (
    <div className="ui-my-6 ui-w-full ui-overflow-hidden ui-rounded ui-border ui-border-zinc-300 dark:ui-border-slate-700">
      <div className="ui-bg-slate-50 dark:ui-bg-slate-950">
        {top ? <div className="ui-px-3 ui-pb-1 ui-pt-3">{top}</div> : null}
        <div className="ui-flex ui-h-12 ui-items-center ui-justify-between ui-border-b ui-border-b-zinc-300 ui-py-2 ui-pl-5 ui-pr-4 dark:ui-border-slate-700">
          <div className="ui-flex ui-items-center ui-gap-2 ui-text-sm ui-text-black dark:ui-text-slate-400">
            {iconLanguage ? languageIcons[iconLanguage] : null} {title ?? ''}
          </div>
          <div className="ui-flex ui-items-center ui-gap-2">
            {options}
            {copy ? (
              <Copy
                content={copy}
                onClick={() => {
                  const props = { language: iconLanguage, snippetPath, title };
                  track('CodeSnippetCopy', props);
                  if (copyEvent) {
                    track(copyEvent, props);
                  }
                }}
                variant={variant}
              />
            ) : null}
          </div>
        </div>
      </div>
      <div className="ui-max-w-full ui-overflow-auto ui-p-4 ui-text-sm ui-bg-white dark:ui-bg-slate-900">
        {children}
      </div>
      {bottom}
    </div>
  );
}
