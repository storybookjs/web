import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { NextRequest } from 'next/server';
import { describe, expect, test } from 'vitest';
import { GET as guideGET } from './app/markdown/[guide]/route';
import { GET as wholeGuideGET } from './app/markdown/[guide]/[framework]/[language]/route';
import { GET as chapterGET } from './app/markdown/[guide]/[framework]/[language]/[chapter]/route';
import { GET as llmsTxtGET } from './app/llms.txt/route';
import { markdownRoute } from './lib/markdown/negotiation';
import { middleware } from './middleware';
import createNextConfig from './next.config.mjs';

const nextConfig = createNextConfig(PHASE_PRODUCTION_BUILD);

/**
 * Page URLs answer HTML or Markdown depending on `Accept`. The middleware
 * negotiates; the config tells Netlify's CDN to keep the two answers apart.
 */
describe('negotiated page URLs', () => {
  test('every page the middleware negotiates carries Netlify-Vary', async () => {
    const headers = await nextConfig.headers!();
    const varying = headers
      .filter((rule) =>
        rule.headers.some(
          (header) =>
            header.key === 'Netlify-Vary' && header.value === 'header=Accept',
        ),
      )
      .map((rule) => rule.source);

    expect(varying).toHaveLength(3);
    const pages = [
      '/',
      '/intro-to-storybook/',
      '/intro-to-storybook/react/en/get-started/',
    ];
    for (const page of pages) expect(markdownRoute(page)).not.toBeNull();
    expect(varying[0]).toBe('/');
  });

  test('no rewrite in the config depends on Accept', async () => {
    const rewrites = await nextConfig.rewrites!();
    if (Array.isArray(rewrites)) throw new Error('Expected rewrite phases');
    expect(rewrites.beforeFiles.filter((rewrite) => rewrite.has)).toEqual([]);
  });
});

describe('middleware', () => {
  const origin = 'https://storybook.js.org';
  const get = (path: string, accept?: string) =>
    middleware(
      new NextRequest(`${origin}${path}`, {
        headers: accept ? { accept } : {},
        nextConfig: { basePath: '/tutorials', trailingSlash: true },
      }),
    );

  test('rewrites a page to its Markdown for a Markdown-only request, uncached by the CDN', () => {
    const response = get(
      '/tutorials/intro-to-storybook/react/en/get-started/',
      'text/markdown',
    );
    expect(response.headers.get('x-middleware-rewrite')).toBe(
      `${origin}/tutorials/markdown/intro-to-storybook/react/en/get-started`,
    );
    expect(response.headers.get('Netlify-CDN-Cache-Control')).toBe('no-store');
    expect(response.headers.get('CDN-Cache-Control')).toBe('no-store');
    expect(response.headers.get('Vary')).toBe('Accept');
  });

  test('rewrites the index to llms.txt for a Markdown-only request', () => {
    expect(
      get('/tutorials/', 'text/markdown').headers.get('x-middleware-rewrite'),
    ).toBe(`${origin}/tutorials/llms.txt`);
  });

  test('leaves browser requests and other paths alone', () => {
    const browser = get(
      '/tutorials/intro-to-storybook/',
      'text/html,application/xhtml+xml,*/*;q=0.8',
    );
    expect(browser.headers.get('x-middleware-rewrite')).toBeNull();
    expect(browser.headers.get('x-middleware-next')).toBe('1');
    expect(
      get('/tutorials/intro-to-storybook/react/', 'text/markdown').headers.get(
        'x-middleware-rewrite',
      ),
    ).toBeNull();
  });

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
