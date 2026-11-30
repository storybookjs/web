import { useId, type ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '../cn';
import type { ChapterEntry } from '../chapter-list';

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
      className={cn(
        'md:ui-sticky md:ui-top-[72px] md:ui-self-start',
        className,
      )}
    >
      <div className="ui-mb-3 ui-text-sm ui-font-bold" id={labelId}>
        {label}
      </div>
      <ul className="ui-border-l ui-border-zinc-200 dark:ui-border-slate-800">
        {entries.map(({ href, title, lang }) => {
          const isActive = href === activeHref;
          return (
            <li key={href}>
              <Link
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  '-ui-ml-px ui-block ui-border-l-2 ui-border-transparent ui-py-[5px] ui-pl-4 ui-text-sm ui-text-zinc-600 ui-transition-colors hover:ui-text-blue-700 dark:ui-text-slate-400 dark:hover:ui-text-blue-400',
                  isActive &&
                    'ui-border-blue-700 ui-font-bold ui-text-blue-700 dark:ui-border-blue-400 dark:ui-text-blue-400',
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
