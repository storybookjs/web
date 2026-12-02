import { Fragment, useId, type ReactNode } from 'react';
import Link from 'next/link';
import { buttonVariants } from '../button';
import { cn } from '../cn';
import { Container } from '../container';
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
      className={cn('ui-text-white', className)}
      style={{
        background: getThemeBackground({ themeColor, themeGradientName }),
      }}
    >
      {top}
      <Container className="ui-flex ui-flex-col-reverse ui-items-center ui-gap-8 ui-py-12 md:ui-py-16 lg:ui-flex-row lg:ui-gap-16 lg:ui-py-24">
        <div className="ui-flex ui-min-w-0 ui-flex-col ui-items-center ui-text-center lg:ui-flex-[0_1_55%] lg:ui-items-start lg:ui-text-left">
          <h1 className="ui-text-4xl ui-font-bold md:ui-text-[56px]/[70px]">
            {title}
          </h1>
          {description ? (
            <p className="ui-mt-4 ui-max-w-[600px] ui-leading-7">
              {description}
            </p>
          ) : null}
          {ctaHref ? (
            <Link
              className={cn(
                buttonVariants({
                  variant: 'solid',
                  rounded: 'full',
                  jumpOnHover: true,
                }),
                'ui-mt-8 ui-h-12 ui-px-6 ui-bg-white ui-text-black hover:ui-bg-white',
              )}
              href={ctaHref}
            >
              {ctaLabel}
            </Link>
          ) : null}
          {languages.length > 0 ? (
            <nav
              aria-labelledby={languagesLabelId}
              className="ui-mt-6 ui-max-w-[600px] ui-text-sm ui-leading-6"
            >
              <span className="ui-font-bold" id={languagesLabelId}>
                Languages
              </span>
              :{' '}
              {languages.map(({ name, href, lang }, index) => (
                <Fragment key={href}>
                  {/* Lines break between languages, never inside a name */}
                  <span className="ui-whitespace-nowrap">
                    <Link
                      className="ui-underline ui-decoration-white/50 ui-underline-offset-4 ui-transition-colors hover:ui-decoration-white"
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
            <ul className="ui-mt-8 ui-flex ui-flex-wrap ui-justify-center ui-gap-x-8 ui-gap-y-4 lg:ui-justify-start">
              {stats.map(({ label, value }) => (
                <li
                  className={cn(
                    'ui-text-sm',
                    !inlineStats &&
                      'ui-flex ui-flex-col ui-items-center lg:ui-items-start',
                  )}
                  key={label}
                >
                  <span
                    className={cn(
                      'ui-font-bold',
                      !inlineStats && 'ui-text-base',
                    )}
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
          <div className="ui-flex ui-min-w-0 ui-flex-1 ui-justify-center">
            <img
              alt={title}
              className={cn(
                'ui-block ui-h-auto ui-max-h-60 ui-max-w-[80%] md:ui-max-h-80 lg:ui-max-h-[480px] lg:ui-max-w-full',
                imageAnimation === 'float' &&
                  'ui-animate-[ui-float_2s_ease-in-out_infinite] motion-reduce:ui-animate-none',
              )}
              src={imageSrc}
            />
          </div>
        ) : null}
      </Container>
    </div>
  );
}
