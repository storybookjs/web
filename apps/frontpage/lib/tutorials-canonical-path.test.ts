import { describe, expect, it } from 'vitest';
import { tutorialsCanonicalPath } from './tutorials-canonical-path';

describe('tutorialsCanonicalPath', () => {
  it.each([
    [
      '/tutorials/intro-to-storybook/react/zh-cn/deploy/',
      '/tutorials/intro-to-storybook/react/zh-CN/deploy/',
    ],
    [
      '/tutorials/intro-to-storybook/react/ZH-TW/deploy/',
      '/tutorials/intro-to-storybook/react/zh-TW/deploy/',
    ],
    [
      '/tutorials/Intro-To-Storybook/React/EN/Get-Started/',
      '/tutorials/intro-to-storybook/react/en/get-started/',
    ],
    [
      '/tutorials/intro-to-storybook/react/zh-cn/deploy',
      '/tutorials/intro-to-storybook/react/zh-CN/deploy',
    ],
    ['/tutorials/Intro-To-Storybook/', '/tutorials/intro-to-storybook/'],
    ['/Tutorials/', '/tutorials/'],
    ['/TUTORIALS', '/tutorials'],
    [
      '/tutorials/intro-to-storybook/react/zh-cn/deploy.md',
      '/tutorials/intro-to-storybook/react/zh-CN/deploy.md',
    ],
    [
      '/tutorials/intro-to-storybook/react/zh-cn.md',
      '/tutorials/intro-to-storybook/react/zh-CN.md',
    ],
    ['/tutorials/Intro-To-Storybook.md', '/tutorials/intro-to-storybook.md'],
  ])('maps %s to %s', (pathname, canonical) => {
    expect(tutorialsCanonicalPath(pathname)).toBe(canonical);
  });

  it('uppercases a region in the language segment only', () => {
    expect(tutorialsCanonicalPath('/tutorials/ab-cd/ef-gh/ij-kl/MN-OP/')).toBe(
      '/tutorials/ab-cd/ef-gh/ij-KL/mn-op/',
    );
  });

  it.each([
    '/tutorials',
    '/tutorials/',
    '/tutorials/intro-to-storybook/',
    '/tutorials/intro-to-storybook.md',
    '/tutorials/intro-to-storybook/react/en/get-started/',
    '/tutorials/intro-to-storybook/react/zh-CN/deploy/',
    '/tutorials/intro-to-storybook/react/zh-TW.md',
    '/tutorials/intro-to-storybook/react-native/en/screen--update-me/',
  ])('returns null for %s, which is already canonical', (pathname) => {
    expect(tutorialsCanonicalPath(pathname)).toBeNull();
  });

  it.each([
    '/tutorials/intro-to-storybook/React/en/get-started/extra/',
    '/tutorials/intro-to-storybook/Task-States.png',
    '/tutorials/GuideCover/CDD.svg',
    '/tutorials/LLMS.txt',
    '/tutorials/sitemap/Sitemap-0.xml',
    '/tutorials/_next/Data',
    '/tutorialsx/React/',
    '/Docs/Get-Started/',
    '/',
  ])('returns null for %s, which is not a tutorials page', (pathname) => {
    expect(tutorialsCanonicalPath(pathname)).toBeNull();
  });
});
