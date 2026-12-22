import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { NextRequest } from 'next/server';
import { describe, expect, test } from 'vitest';
import { GET as guideGET } from './app/markdown/[guide]/route';
import { GET as wholeGuideGET } from './app/markdown/[guide]/[framework]/[language]/route';
import { GET as chapterGET } from './app/markdown/[guide]/[framework]/[language]/[chapter]/route';
import { GET as llmsTxtGET } from './app/llms.txt/route';
import { middleware } from './middleware';
import createNextConfig from './next.config.mjs';

const nextConfig = createNextConfig(PHASE_PRODUCTION_BUILD);

/**
 * This app answers a page URL with HTML only. The frontpage's middleware
 * sends a Markdown request on to the page's .md URL, so nothing here may
 * answer one URL in two ways: Netlify's CDN would store one answer for both.
 */
describe('page URLs', () => {
  test('no rewrite in the config depends on Accept', async () => {
    const rewrites = await nextConfig.rewrites!();
    if (Array.isArray(rewrites)) throw new Error('Expected rewrite phases');
    expect(rewrites.beforeFiles.filter((rewrite) => rewrite.has)).toEqual([]);
  });
});

describe('middleware', () => {
  const origin = 'https://storybook.js.org';
  const get = (path: string) =>
    middleware(
      new NextRequest(`${origin}${path}`, {
        nextConfig: { basePath: '/tutorials', trailingSlash: true },
      }),
    );

  test('redirects the internal Markdown routes to their .md URLs', () => {
    const response = get('/tutorials/markdown/intro-to-storybook/react/en/');
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe(
      `${origin}/tutorials/intro-to-storybook/react/en.md`,
    );
  });
});

describe('Markdown responses', () => {
  const ref = {
    guide: 'intro-to-storybook',
    framework: 'react',
    language: 'en',
  };
  const request = new Request('https://storybook.js.org/');
  const responses: [string, () => Response][] = [
    ['llms.txt', () => llmsTxtGET()],
    ['guide', () => guideGET(request, { params: { guide: ref.guide } })],
    ['whole guide', () => wholeGuideGET(request, { params: ref })],
    [
      'chapter',
      () => chapterGET(request, { params: { ...ref, chapter: 'get-started' } }),
    ],
  ];

  test.each(responses)('%s varies by Accept', (_name, get) => {
    expect(get().headers.get('Vary')).toBe('Accept');
  });
});
