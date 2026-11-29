import type { ReactNode } from 'react';
import { cn } from '../cn';
import { LinkCard } from '../link-card';

export interface ChapterEntry {
  href: string;
  title: string;
  description?: string;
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
    <ol className={cn('ui-flex ui-flex-col ui-gap-3', className)}>
      {entries.map(({ href, title, description }, index) => (
        <li key={href}>
          <LinkCard
            className="ui-px-6 ui-py-4"
            description={description}
            href={href}
            icon={
              <span className="ui-w-8 ui-text-center ui-text-xl ui-font-black ui-tabular-nums ui-text-zinc-500 dark:ui-text-slate-500">
                {index + 1}
              </span>
            }
            title={title}
          />
        </li>
      ))}
    </ol>
  );
}
