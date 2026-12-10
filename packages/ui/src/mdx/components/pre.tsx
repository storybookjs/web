'use client';

import { useContext, type FC, type ReactNode } from 'react';
import {
  CodeSnippetsWrapper,
  type IconLanguage,
} from '../../code-snippets-wrapper/wrapper';
import { FigureContext } from './figure-provider';

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- With an interface, we get this error in ./index: https://github.com/microsoft/TypeScript/issues/5711
type PreProps = {
  children?: ReactNode;
  raw?: string;
  'data-language'?: string;
};

/** The icon of each language, and of each file extension */
const icons = {
  js: 'js',
  jsx: 'js',
  javascript: 'js',
  json: 'js',
  jsonc: 'js',
  ts: 'ts',
  tsx: 'ts',
  typescript: 'ts',
  sh: 'sh',
  shell: 'sh',
  bash: 'sh',
  html: 'sh',
  yaml: 'sh',
  yml: 'sh',
  md: 'md',
  markdown: 'md',
  mdx: 'mdx',
  vue: 'vue',
  svelte: 'svelte',
  diff: 'diff',
} as const satisfies Record<string, IconLanguage>;

type Icon = (typeof icons)[keyof typeof icons];

const iconOf = (name: string | undefined): Icon | undefined =>
  name && Object.prototype.hasOwnProperty.call(icons, name)
    ? icons[name as keyof typeof icons]
    : undefined;

/**
 * The icon of a code block: a diff's, else the icon of the file its title
 * names (`Task.vue` is Vue, even in an `html` block), else its language's.
 * Undefined for a language without an icon, which gets the wrapper's default.
 */
function iconLanguageOf(
  language: string | undefined,
  title: string,
): Icon | null | undefined {
  if (language === 'diff') return 'diff';
  const dot = title.lastIndexOf('.');
  const fromFile =
    dot === -1 ? undefined : iconOf(title.slice(dot + 1).toLowerCase());
  if (fromFile) return fromFile;
  return language ? iconOf(language) : null;
}

export const Pre: FC<PreProps> = ({ children, raw, ...restProps }) => {
  const context = useContext(FigureContext);
  const { title } = context ?? {};

  const iconLanguage = iconLanguageOf(restProps['data-language'], title ?? '');

  return (
    <CodeSnippetsWrapper
      copy={raw}
      iconLanguage={iconLanguage}
      title={title ?? ''}
    >
      <pre>{children}</pre>
    </CodeSnippetsWrapper>
  );
};
