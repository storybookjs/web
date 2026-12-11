/* eslint-disable @next/next/no-img-element -- The cover's URL is used as given, and it keeps its own aspect ratio */
import { Fragment, useId, type ReactNode } from 'react';
import Link from 'next/link';
import { Container } from '@repo/ui';
import { cn } from '@repo/utils';
import { getThemeBackground } from './theme-background';

export interface GuideHeroProps {
  title: string;
  description?: string;
  ctaHref?: string;
  /** Defaults to "Get started" */
  ctaLabel?: string;
  /** Cover image URL, used as given */
  imageSrc?: string;
  imageAnimation?: 'float' | null;
  themeColor: string;
  themeGradientName?: string | null;
  /**
   * Links to the guide in each language it is written in. `name` is best
   * written in that language, with the language as `lang`.
   */
  languages: { name: string; href: string; lang?: string }[];
  stats: { label: string; value: string | number }[];
  /**
   * Content on the band above the hero's content, such as a site header.
   * It spans the band's full width, so it aligns its own content.
   */
  top?: ReactNode;
  className?: string;
}

export function GuideHero({
  title,
  description,
  ctaHref,
  ctaLabel = 'Get started',
  imageSrc,
  imageAnimation,
  themeColor,
  themeGradientName,
  languages,
  stats,
  top,
  className,
}: GuideHeroProps): ReactNode {
  const languagesLabelId = useId();
  // A single stat reads as one phrase ("9 Chapters"); several stack each
  // value above its label.
  const inlineStats = stats.length === 1;

  return (
    // Not a <section>: a site header in `top` stays the page's banner landmark
    <div
      className={cn('text-white', className)}
      style={{
        background: getThemeBackground({ themeColor, themeGradientName }),
      }}
    >
      {top}
      <Container className="flex flex-col-reverse items-center gap-8 py-12 md:py-16 lg:flex-row lg:gap-16 lg:py-24">
        <div className="flex min-w-0 flex-col items-center text-center lg:flex-[0_1_55%] lg:items-start lg:text-left">
          <h1 className="text-4xl font-bold md:text-[56px]/[70px]">{title}</h1>
          {description ? (
            <p className="mt-4 max-w-[600px] leading-7">{description}</p>
          ) : null}
          {ctaHref ? (
            <Link
              className="mt-8 flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-sm font-bold text-black ring-offset-white transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300"
              href={ctaHref}
            >
              {ctaLabel}
            </Link>
          ) : null}
          {languages.length > 0 ? (
            <nav
              aria-labelledby={languagesLabelId}
              className="mt-6 max-w-[600px] text-sm leading-6"
            >
              <span className="font-bold" id={languagesLabelId}>
                Languages
              </span>
              :{' '}
              {languages.map(({ name, href, lang }, index) => (
                <Fragment key={href}>
                  {/* Lines break between languages, never inside a name */}
                  <span className="whitespace-nowrap">
                    <Link
                      className="underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
                      href={href}
                      hrefLang={lang}
                      lang={lang}
                    >
                      {name}
                    </Link>
                    {index < languages.length - 1 ? ',' : null}
                  </span>{' '}
                </Fragment>
              ))}
            </nav>
          ) : null}
          {stats.length > 0 ? (
            <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-4 lg:justify-start">
              {stats.map(({ label, value }) => (
                <li
                  className={cn(
                    'text-sm',
                    !inlineStats && 'flex flex-col items-center lg:items-start',
                  )}
                  key={label}
                >
                  <span
                    className={cn('font-bold', !inlineStats && 'text-base')}
                  >
                    {value}
                  </span>{' '}
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {imageSrc ? (
          <div className="flex min-w-0 flex-1 justify-center">
            <img
              alt={title}
              className={cn(
                'block h-auto max-h-60 max-w-[80%] md:max-h-80 lg:max-h-[480px] lg:max-w-full',
                imageAnimation === 'float' &&
                  'animate-[float_2s_ease-in-out_infinite] motion-reduce:animate-none',
              )}
              src={imageSrc}
            />
          </div>
        ) : null}
      </Container>
    </div>
  );
}
