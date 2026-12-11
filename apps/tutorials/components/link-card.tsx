import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@repo/utils';

export interface LinkCardProps {
  href: string;
  title?: string;
  description: ReactNode;
  icon?: ReactNode;
  /** Label of a button rendered at the end of the card */
  action?: string;
  /**
   * Language of the title and description, when it may differ from the
   * page's. They take their direction from their text, so right-to-left text
   * reads correctly in a left-to-right card. The icon and action keep the
   * page's language.
   */
  lang?: string;
  className?: string;
}

const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

export function LinkCard({
  href,
  title,
  description,
  icon,
  action,
  lang,
  className,
}: LinkCardProps): ReactNode {
  const classes = cn(
    'group flex flex-col gap-4 rounded border border-zinc-300 bg-white p-6 ring-offset-white transition-all duration-300 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 sm:flex-row sm:items-center sm:gap-6 dark:border-slate-700 dark:bg-slate-950 dark:ring-offset-slate-950 dark:hover:border-blue-500 dark:focus-visible:ring-slate-300',
    className,
  );

  // Text in a language of its own takes its direction from its content
  const dir = lang ? 'auto' : undefined;

  const content = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {icon ? (
          <div
            aria-hidden
            className="flex flex-none text-blue-700 dark:text-blue-400"
          >
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          {title ? (
            <div
              className="font-bold text-black dark:text-white"
              dir={dir}
              lang={lang}
            >
              {title}
            </div>
          ) : null}
          {description ? (
            <div
              className={cn(
                'text-sm',
                title
                  ? 'mt-1 text-zinc-600 dark:text-slate-400'
                  : 'text-black dark:text-white',
              )}
              dir={dir}
              lang={lang}
            >
              {description}
            </div>
          ) : null}
        </div>
      </div>
      {action ? (
        <span className="flex h-8 flex-none items-center justify-center gap-2 self-start whitespace-nowrap rounded-md bg-blue-700 px-2 text-sm font-bold text-white transition-all duration-300 hover:bg-blue-800 group-hover:bg-blue-800 sm:self-auto">
          {action}
        </span>
      ) : null}
    </>
  );

  if (isExternal(href)) {
    return (
      <a className={classes} href={href} rel="noopener" target="_blank">
        {content}
      </a>
    );
  }

  return (
    <Link className={classes} href={href}>
      {content}
    </Link>
  );
}
