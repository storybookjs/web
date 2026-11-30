import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { describe, expect, test } from 'vitest';
import { GET as guideGET } from './app/markdown/[guide]/route';
import { GET as wholeGuideGET } from './app/markdown/[guide]/[framework]/[language]/route';
import { GET as chapterGET } from './app/markdown/[guide]/[framework]/[language]/[chapter]/route';
import { GET as llmsTxtGET } from './app/llms.txt/route';
import createNextConfig from './next.config.mjs';

const nextConfig = createNextConfig(PHASE_PRODUCTION_BUILD);

/**
 * Page URLs answer HTML or Markdown depending on `Accept`, so every cache in
 * front of the app has to keep the two apart.
 */
describe('negotiated page URLs', () => {
  test('carry Netlify-Vary on exactly the sources rewritten by Accept', async () => {
    const rewrites = await nextConfig.rewrites!();
    if (Array.isArray(rewrites)) throw new Error('Expected rewrite phases');
    const negotiated = rewrites.beforeFiles
      .filter((rewrite) =>
        rewrite.has?.some(
          (condition) =>
            condition.type === 'header' && condition.key === 'accept',
        ),
      )
      .map((rewrite) => rewrite.source);

    const headers = await nextConfig.headers!();
    const varying = headers
      .filter((rule) =>
        rule.headers.some(
          (header) =>
            header.key === 'Netlify-Vary' && header.value === 'header=Accept',
        ),
      )
      .map((rule) => rule.source);

    expect(negotiated).toHaveLength(3);
    expect(varying).toEqual(negotiated);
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
