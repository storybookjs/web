import type { Locale } from '../i18n/locales';
import type { ChapterRef } from './index';

/** Major Storybook version the guides are written for */
export const storybookVersion = 11;

/**
 * Storybook version each translation was last updated for, by guide, framework
 * and language. A translation whose version differs from `storybookVersion`
 * shows the "translation out of date" notice.
 */
export const tutorialStatus: Record<
  string,
  Record<string, Partial<Record<Locale, number>>>
> = {
  'intro-to-storybook': {
    react: {
      de: 5.3,
      en: 10,
      es: 8.3,
      fr: 8.3,
      it: 7.6,
      ja: 8.3,
      ko: 10,
      nl: 5.3,
      pt: 5.3,
      'zh-CN': 6.1,
      'zh-TW': 6.3,
      ar: 6.3,
    },
    'react-native': {
      en: 8.1,
      es: 5.3,
      pt: 7.6,
    },
    vue: {
      en: 10,
      es: 6.1,
      fr: 5.3,
      ja: 10,
      pt: 5.3,
      it: 7.6,
      'zh-CN': 8.1,
    },
    angular: {
      en: 10,
      ja: 6.3,
      es: 6.3,
      pt: 5.3,
    },
    svelte: {
      en: 10,
      es: 5.3,
    },
  },
  'visual-testing-handbook': {
    react: {
      en: 10,
      es: 9.0,
      ko: 9.0,
    },
  },
  'ui-testing-handbook': {
    react: {
      en: 8.3,
      ko: 6.5,
    },
  },
  'ai-ready-design-systems': {
    universal: {
      en: 11,
    },
  },
};

/**
 * Whether a translation targets the current Storybook version, or `undefined`
 * when `tutorialStatus` has no entry for it.
 */
export function isTranslationUpToDate({
  guide,
  framework,
  language,
}: Omit<ChapterRef, 'chapter'>): boolean | undefined {
  const version = tutorialStatus[guide]?.[framework]?.[language];
  if (version === undefined) return undefined;
  return version === storybookVersion;
}
