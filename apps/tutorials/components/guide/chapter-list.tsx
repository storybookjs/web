import type { ReactNode } from 'react';
import { cn } from '@repo/utils';
import { LinkCard } from '../link-card';

export interface ChapterEntry {
  href: string;
  title: string;
  description?: string;
  /**
   * Language of the title and description, when it may differ from the
   * page's
   */
  lang?: string;
}

export interface ChapterListProps {
  entries: ChapterEntry[];
  className?: string;
}

export function ChapterList({
  entries,
  className,
}: ChapterListProps): ReactNode {
  return (
    <ol className={cn('flex flex-col gap-3', className)}>
      {entries.map(({ href, title, description, lang }, index) => (
        <li key={href}>
          <LinkCard
            className="px-6 py-4"
            description={description}
            href={href}
            icon={
              <span className="w-8 text-center text-xl font-black tabular-nums text-zinc-500 dark:text-slate-500">
                {index + 1}
              </span>
            }
            lang={lang}
            title={title}
          />
        </li>
      ))}
    </ol>
  );
}
