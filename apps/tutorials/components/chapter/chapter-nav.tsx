import { useId, type ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@repo/utils';
import type { ChapterEntry } from '../guide/chapter-list';

export interface ChapterNavProps {
  label: string;
  entries: ChapterEntry[];
  /** `href` of the current chapter */
  activeHref: string;
  className?: string;
}

export function ChapterNav({
  label,
  entries,
  activeHref,
  className,
}: ChapterNavProps): ReactNode {
  const labelId = useId();

  return (
    <nav
      aria-labelledby={labelId}
      className={cn('md:sticky md:top-[72px] md:self-start', className)}
    >
      <div className="mb-3 text-sm font-bold" id={labelId}>
        {label}
      </div>
      <ul className="border-l border-zinc-200 dark:border-slate-800">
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
