'use client';

import { useId, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronSmallDownIcon } from '@storybook/icons';
import { cn } from '@repo/utils';
import type { ChapterEntry } from '../guide/chapter-list';

export interface ChapterNavProps {
  label: string;
  entries: ChapterEntry[];
  /** `href` of the current chapter */
  activeHref: string;
  className?: string;
}

/**
 * The list of a guide's chapters. From the `md` breakpoint the list always
 * shows. Below it, the list is collapsed under its heading, which is a button
 * that opens and closes it: the full list would push the chapter's text down
 * the page.
 */
export function ChapterNav({
  label,
  entries,
  activeHref,
  className,
}: ChapterNavProps): ReactNode {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav
      aria-label={label}
      className={cn('md:sticky md:top-[72px] md:self-start', className)}
    >
      <div className="mb-3 text-sm font-bold max-md:hidden">{label}</div>
      <button
        aria-controls={listId}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-2 py-2 text-sm font-bold md:hidden"
        onClick={() => {
          setIsOpen((open) => !open);
        }}
        type="button"
      >
        {label}
        <ChevronSmallDownIcon
          aria-hidden
          className={cn(
            'transition-transform motion-reduce:transition-none',
            isOpen && 'rotate-180',
          )}
        />
      </button>
      <ul
        className={cn(
          'border-l border-zinc-200 dark:border-slate-800',
          !isOpen && 'max-md:hidden',
          'max-md:mt-2',
        )}
        id={listId}
      >
        {entries.map(({ href, title, lang }) => {
          const isActive = href === activeHref;
          return (
            <li key={href}>
              <Link
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  '-ml-px block border-l-2 border-transparent py-[5px] pl-4 text-sm text-zinc-600 transition-colors hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400',
                  isActive &&
                    'border-blue-700 font-bold text-blue-700 dark:border-blue-400 dark:text-blue-400',
                )}
                href={href}
                lang={lang}
              >
                {title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
