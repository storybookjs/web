import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '../cn';
import { getThemeBackground } from './theme-background';

export interface GuideCardProps {
  href: string;
  title: string;
  description: string;
  chapterCount?: number;
  /** Thumbnail URL, used as given */
  imageSrc?: string;
  themeColor: string;
  themeGradientName?: string | null;
  isNew?: boolean;
  className?: string;
}

export function GuideCard({
  href,
  title,
  description,
  chapterCount,
  imageSrc,
  themeColor,
  themeGradientName,
  isNew = false,
  className,
}: GuideCardProps): ReactNode {
  return (
    <Link
      className={cn(
        'ui-relative ui-flex ui-h-full ui-flex-col ui-gap-6 ui-rounded-lg ui-p-6 ui-text-white ui-shadow-md ui-ring-offset-white ui-transition-all ui-duration-300 hover:-ui-translate-y-0.5 motion-reduce:hover:ui-translate-y-0 hover:ui-shadow-xl focus-visible:ui-outline-none focus-visible:ui-ring-2 focus-visible:ui-ring-blue-800 focus-visible:ui-ring-offset-2 dark:ui-shadow-none dark:ui-ring-offset-slate-950 dark:focus-visible:ui-ring-slate-300',
        className,
      )}
      href={href}
      style={{
        background: getThemeBackground({ themeColor, themeGradientName }),
      }}
    >
      <span className="ui-block">
        <span
          className={cn(
            'ui-block ui-text-2xl ui-font-bold',
            isNew && 'ui-pr-12',
          )}
        >
          {title}
        </span>
        <span className="ui-mt-2 ui-block ui-text-sm ui-leading-6">
          {description}
        </span>
      </span>
      {chapterCount ? (
        <span className="ui-block ui-text-xs ui-font-bold ui-uppercase ui-tracking-wider">
          {chapterCount} {chapterCount === 1 ? 'Chapter' : 'Chapters'}
        </span>
      ) : null}
      {imageSrc ? (
        <span className="ui-mt-auto ui-flex ui-h-[136px] ui-items-center ui-justify-center">
          <img
            alt=""
            className="ui-max-h-full ui-max-w-full"
            loading="lazy"
            src={imageSrc}
          />
        </span>
      ) : null}
      {isNew ? (
        <span className="ui-absolute ui-right-3 ui-top-3 ui-rounded-full ui-bg-black/40 ui-px-2 ui-py-0.5 ui-text-[10px] ui-font-bold ui-uppercase ui-leading-4 ui-tracking-wider">
          New
        </span>
      ) : null}
    </Link>
  );
}
