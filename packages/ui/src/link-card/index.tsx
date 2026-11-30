import type { ReactNode } from 'react';
import Link from 'next/link';
import { buttonVariants } from '../button';
import { cn } from '../cn';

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
    'ui-group ui-flex ui-flex-col ui-gap-4 ui-rounded ui-border ui-border-zinc-300 ui-bg-white ui-p-6 ui-ring-offset-white ui-transition-all ui-duration-300 hover:-ui-translate-y-0.5 motion-reduce:hover:ui-translate-y-0 hover:ui-border-blue-500 focus-visible:ui-outline-none focus-visible:ui-ring-2 focus-visible:ui-ring-blue-800 focus-visible:ui-ring-offset-2 sm:ui-flex-row sm:ui-items-center sm:ui-gap-6 dark:ui-border-slate-700 dark:ui-bg-slate-950 dark:ui-ring-offset-slate-950 dark:hover:ui-border-blue-500 dark:focus-visible:ui-ring-slate-300',
    className,
  );

  // Text in a language of its own takes its direction from its content
  const dir = lang ? 'auto' : undefined;

  const content = (
    <>
      <div className="ui-flex ui-min-w-0 ui-flex-1 ui-items-center ui-gap-4">
        {icon ? (
          <div
            aria-hidden
            className="ui-flex ui-flex-none ui-text-blue-700 dark:ui-text-blue-400"
          >
            {icon}
          </div>
        ) : null}
        <div className="ui-min-w-0">
          {title ? (
            <div
              className="ui-font-bold ui-text-black dark:ui-text-white"
              dir={dir}
              lang={lang}
            >
              {title}
            </div>
          ) : null}
          {description ? (
            <div
              className={cn(
                'ui-text-sm',
                title
                  ? 'ui-mt-1 ui-text-zinc-600 dark:ui-text-slate-400'
                  : 'ui-text-black dark:ui-text-white',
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
        <span
          className={cn(
            buttonVariants({ variant: 'solid', size: 'md' }),
            'ui-flex-none ui-self-start ui-bg-blue-700 hover:ui-bg-blue-800 group-hover:ui-bg-blue-800 sm:ui-self-auto',
          )}
        >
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
