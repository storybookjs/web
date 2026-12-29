import Link from 'next/link';
import { ChevronSmallDownIcon, GlobeIcon } from '@storybook/icons';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui';
import {
  type Chapter,
  type ContentIndex,
  getCounterpart,
  getLanguages,
} from '../../lib/content';
import { getLocaleName } from '../../lib/i18n/locales';
import { site } from '../../lib/site';

interface LanguageSelectorProps {
  index: ContentIndex;
  chapter: Chapter;
  /** Label of the link shown when the guide has a single language */
  helpTranslateLabel: string;
}

/**
 * The chapter's language, with a menu of every language the guide is
 * translated into, in any framework. Each leads to this chapter in that
 * language, or the nearest page that exists there. A guide in a single
 * language invites translations instead.
 */
export function LanguageSelector({
  index,
  chapter,
  helpTranslateLabel,
}: LanguageSelectorProps) {
  const languages = getLanguages(index, chapter.guide);

  if (languages.length < 2) {
    return (
      <Button asChild size="md" variant="ghost">
        <a
          href={`${site.repoUrl}/tree/${site.repoBranch}/apps/tutorials#readme`}
          rel="noopener"
          target="_blank"
        >
          {helpTranslateLabel}
        </a>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button rounded="full" size="md" variant="outline">
          <GlobeIcon aria-hidden />
          <span className="sr-only">Language: </span>
          <span lang={chapter.language}>{getLocaleName(chapter.language)}</span>
          <ChevronSmallDownIcon className="transition-transform group-data-[state=open]:rotate-180" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {languages.map((language) => {
          const isCurrent = language === chapter.language;
          return (
            <DropdownMenuItem asChild key={language}>
              <Link
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  isCurrent ? 'cursor-pointer font-bold' : 'cursor-pointer'
                }
                href={getCounterpart(index, chapter, { language }).href}
                hrefLang={language}
                lang={language}
              >
                {getLocaleName(language)}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
