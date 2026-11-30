/* eslint-disable @next/next/no-img-element -- The thumbnail's URL is used as given, and it keeps its own aspect ratio */
import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@repo/utils';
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
        'relative flex h-full flex-col gap-6 rounded-lg p-6 text-white shadow-md ring-offset-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 motion-reduce:hover:translate-y-0 dark:shadow-none dark:ring-offset-slate-950 dark:hover:shadow-xl dark:focus-visible:ring-slate-300',
        className,
      )}
      href={href}
      style={{
        background: getThemeBackground({ themeColor, themeGradientName }),
      }}
    >
      <span className="block">
        <span className={cn('block text-2xl font-bold', isNew && 'pr-12')}>
          {title}
        </span>
        <span className="mt-2 block text-sm leading-6">{description}</span>
      </span>
      {chapterCount ? (
        <span className="block text-xs font-bold uppercase tracking-wider">
          {chapterCount} {chapterCount === 1 ? 'Chapter' : 'Chapters'}
        </span>
      ) : null}
      {imageSrc ? (
        <span className="mt-auto flex h-[136px] items-center justify-center">
          <img
            alt=""
            className="max-h-full max-w-full"
            loading="lazy"
            src={imageSrc}
          />
        </span>
      ) : null}
      {isNew ? (
        <span className="absolute right-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold uppercase leading-4 tracking-wider">
          New
        </span>
      ) : null}
    </Link>
  );
}
