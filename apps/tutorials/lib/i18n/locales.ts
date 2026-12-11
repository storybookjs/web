/** Languages that tutorial chapters are written in, as used in chapter URLs */
export const locales = [
  'en',
  'es',
  'pt',
  'ja',
  'ko',
  'zh-CN',
  'zh-TW',
  'it',
  'fr',
  'nl',
  'de',
  'ar',
] as const;

export type Locale = (typeof locales)[number];

const localeNames: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  ja: '日本語',
  ko: '한국어',
  'zh-CN': '简体中文',
  'zh-TW': '正體中文',
  it: 'Italiano',
  fr: 'Français',
  nl: 'Nederlands',
  de: 'Deutsch',
  ar: 'العربية',
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** The language's name in that language, e.g. "Español" */
export function getLocaleName(locale: Locale): string {
  return localeNames[locale];
}

/** Writing direction, for the `dir` attribute of content in that language */
export function getLocaleDirection(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/**
 * The `lang` and `dir` attributes of an element holding content in that
 * language, within a page whose interface is in English.
 */
export function getLanguageAttributes(locale: Locale): {
  lang: Locale;
  dir: 'ltr' | 'rtl';
} {
  return { lang: locale, dir: getLocaleDirection(locale) };
}
