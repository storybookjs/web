import { expect, test } from 'vitest';
import { getDictionary } from './get-dictionary';
import {
  getLanguageAttributes,
  getLocaleDirection,
  getLocaleName,
  isLocale,
  locales,
} from './locales';

test('every locale has a name', () => {
  for (const l of locales) expect(getLocaleName(l)).not.toBe('');
});

test('Arabic is right-to-left, others are not', () => {
  expect(getLocaleDirection('ar')).toBe('rtl');
  expect(getLocaleDirection('ja')).toBe('ltr');
});

test('content in Arabic is marked right-to-left, other content left-to-right', () => {
  expect(getLanguageAttributes('ar')).toEqual({ lang: 'ar', dir: 'rtl' });
  expect(getLanguageAttributes('zh-CN')).toEqual({ lang: 'zh-CN', dir: 'ltr' });
});

test('rejects unknown locales', () => {
  expect(isLocale('xx')).toBe(false);
});

test('Korean chapters get the Korean notice', () => {
  expect(getDictionary('ko').translationOutdated).not.toBe(
    getDictionary('en').translationOutdated,
  );
});

test('missing keys fall back to English', () => {
  expect(getDictionary('ja').nextChapter).toBe(getDictionary('en').nextChapter);
});

test('English chapters have their own notice, which does not call them a translation', () => {
  expect(getDictionary('en').guideOutdated).not.toMatch(/translation/i);
});
