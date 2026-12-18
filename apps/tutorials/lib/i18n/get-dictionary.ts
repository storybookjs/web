import type { Locale } from './locales';
import { ar } from './dictionaries/ar';
import { de } from './dictionaries/de';
import { en } from './dictionaries/en';
import { es } from './dictionaries/es';
import { fr } from './dictionaries/fr';
import { it } from './dictionaries/it';
import { ja } from './dictionaries/ja';
import { ko } from './dictionaries/ko';
import { nl } from './dictionaries/nl';
import { pt } from './dictionaries/pt';
import { zhCN } from './dictionaries/zh-cn';
import { zhTW } from './dictionaries/zh-tw';

/**
 * Interface strings of a chapter page. Strings that take a value mark it with
 * a `{name}` placeholder, which the caller replaces.
 */
export interface Dictionary {
  /** Notice shown on a translation that lags behind the English guide */
  translationOutdated: string;
  /** Link text inviting contributions, shown after `translationOutdated` */
  translationOutdatedLink: string;
  /**
   * Notice shown on an English chapter written for an older Storybook
   * version. English chapters are the original, not a translation.
   */
  guideOutdated: string;
  chapters: string;
  nextChapter: string;
  editOnGithub: string;
  helpTranslate: string;
  /** Takes `{commit}`: the commit matching the chapter's code */
  codeInSync: string;
  /** Takes `{branch}`: the branch matching the chapter's code */
  codeInSyncBranch: string;
  shareOnTwitter: string;
}

const translations: Record<Exclude<Locale, 'en'>, Partial<Dictionary>> = {
  es,
  pt,
  ja,
  ko,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  it,
  fr,
  nl,
  de,
  ar,
};

/** The locale's strings, with English for any it does not translate */
export function getDictionary(locale: Locale): Dictionary {
  if (locale === 'en') return en;
  return { ...en, ...translations[locale] };
}
