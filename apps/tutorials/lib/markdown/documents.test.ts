import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import {
  type ContentIndex,
  getChapter,
  getGuide,
  loadContent,
} from '../content';
import {
  chapterMarkdown,
  guideMarkdown,
  llmsTxt,
  wholeGuideMarkdown,
} from './documents';

const index = loadContent(
  fileURLToPath(new URL('../content/__fixtures__/content', import.meta.url)),
);

const url = (path: string) => `https://storybook.js.org/tutorials${path}`;

const chapter = (language: 'en' | 'es', name: string) =>
  getChapter(index, {
    guide: 'alpha',
    framework: 'react',
    language,
    chapter: name,
  })!;

/** The fixture index with the bodies of some chapters replaced */
const withBodies = (bodies: Record<string, string>): ContentIndex => ({
  guides: index.guides,
  chapters: index.chapters.map((entry) => {
    const body = bodies[entry.href];
    return body === undefined ? entry : { ...entry, body };
  }),
});

test('chapter markdown: title, description, header line, body, next chapter link', () => {
  expect(chapterMarkdown(index, chapter('en', 'one'))).toBe(
    [
      '# One',
      '',
      'About One',
      '',
      `> Chapter of alpha guide (React, English). [Web page](${url('/alpha/react/en/one/')}) · [Whole guide as Markdown](${url('/alpha/react/en.md')})`,
      '',
      'Body of One.',
      '',
      `Next chapter: [Two](${url('/alpha/react/en/two.md')})`,
      '',
    ].join('\n'),
  );
});

test('chapter markdown names the language in that language and skips chapters the translation lacks', () => {
  const md = chapterMarkdown(index, chapter('es', 'one'));
  expect(md).toContain('(React, Español)');
  expect(md).toContain(
    `[Whole guide as Markdown](${url('/alpha/react/es.md')})`,
  );
  expect(md).toContain(
    `Next chapter: [Tres](${url('/alpha/react/es/three.md')})`,
  );
});

test('the last chapter has no next-chapter line', () => {
  const md = chapterMarkdown(index, chapter('en', 'three'));
  expect(md).not.toContain('Next chapter');
  expect(md.endsWith('Body of Three.\n')).toBe(true);
  expect(chapterMarkdown(index, chapter('en', 'extra'))).not.toContain(
    'Next chapter',
  );
});

test('chapter markdown keeps the body’s headings and points chapter links at their Markdown', () => {
  const custom = withBodies({
    '/alpha/react/en/one/':
      '## Setup\n\nSee [the next chapter](/alpha/react/en/two/#start).',
  });
  const md = chapterMarkdown(custom, getChapter(custom, chapter('en', 'one'))!);
  expect(md).toContain('\n## Setup\n');
  expect(md).toContain(
    `See [the next chapter](${url('/alpha/react/en/two.md#start')}).`,
  );
});

test('guide markdown lists chapters and every translation’s whole guide', () => {
  expect(guideMarkdown(index, getGuide(index, 'alpha')!)).toBe(
    [
      '# alpha guide',
      '',
      'Hero text of the alpha guide',
      '',
      '## Overview',
      '',
      'Overview of the alpha guide',
      '',
      'Body of the alpha guide.',
      '',
      '## Table of contents',
      '',
      `1. [One](${url('/alpha/react/en/one.md')}): About One`,
      `2. [Two](${url('/alpha/react/en/two.md')}): About Two`,
      `3. [Three](${url('/alpha/react/en/three.md')}): About Three`,
      '',
      '## Translations',
      '',
      `- [React, English](${url('/alpha/react/en.md')})`,
      `- [React, Español](${url('/alpha/react/es.md')})`,
      `- [Vue, English](${url('/alpha/vue/en.md')})`,
      `- [Vue, Français](${url('/alpha/vue/fr.md')})`,
      '',
    ].join('\n'),
  );
});

test('the guide’s table of contents falls back to its first translation without React in English', () => {
  const custom: ContentIndex = {
    guides: index.guides,
    chapters: index.chapters.filter(
      (entry) => !(entry.guide === 'alpha' && entry.framework === 'react'),
    ),
  };
  const md = guideMarkdown(custom, getGuide(custom, 'alpha')!);
  expect(md).toContain(
    `## Table of contents\n\n1. [One (Vue)](${url('/alpha/vue/en/one.md')}): About One (Vue)\n\n`,
  );
});

test('whole guide follows toc order and skips chapters the translation lacks', () => {
  // alpha react/es has one and three only
  const md = wholeGuideMarkdown(index, {
    guide: 'alpha',
    framework: 'react',
    language: 'es',
  })!;
  expect(md.indexOf('## ')).toBeLessThan(md.lastIndexOf('## '));
  expect(md).not.toContain('/alpha/react/es/two.md');
  expect(md).toBe(
    [
      '# alpha guide',
      '',
      `> React, Español: every chapter in one document. [Web page](${url('/alpha/')}) · [Guide overview as Markdown](${url('/alpha.md')})`,
      '',
      'Overview of the alpha guide',
      '',
      '## Uno',
      '',
      'About Uno',
      '',
      'Body of Uno.',
      '',
      '## Tres',
      '',
      'About Tres',
      '',
      'Body of Tres.',
      '',
    ].join('\n'),
  );
});

test('whole guide moves chapter headings down one level and leaves out chapters outside toc', () => {
  const custom = withBodies({
    '/alpha/react/en/two/': '## Setup\n\n### Details\n\nText.',
  });
  const md = wholeGuideMarkdown(custom, {
    guide: 'alpha',
    framework: 'react',
    language: 'en',
  })!;
  expect(md).toContain(
    '## Two\n\nAbout Two\n\n### Setup\n\n#### Details\n\nText.\n',
  );
  expect(md).not.toContain('Extra');
  expect(md).not.toContain('Next chapter');
  expect(md.endsWith('Body of Three.\n')).toBe(true);
});

test('a translation with no chapters has no whole guide', () => {
  expect(
    wholeGuideMarkdown(index, {
      guide: 'alpha',
      framework: 'vue',
      language: 'es',
    }),
  ).toBeNull();
  expect(
    wholeGuideMarkdown(index, {
      guide: 'missing',
      framework: 'react',
      language: 'en',
    }),
  ).toBeNull();
});

test('llms.txt lists guides, whole guides and chapters, without drafts', () => {
  const txt = llmsTxt(index, { includeDrafts: false });
  expect(txt).toBe(
    [
      '# Storybook Tutorials',
      '',
      '> Learn how to build and test UI components with Storybook. Our in-depth frontend guides are created by Storybook maintainers and peer-reviewed by the open source community.',
      '',
      'Every tutorial page is also available as Markdown. Each guide below lists its overview, the whole guide in one document for each framework and language, and its chapters (in React and English where the guide has them).',
      '',
      '## alpha guide',
      '',
      `- [Overview](${url('/alpha.md')}): The alpha guide`,
      `- [Whole guide: React, English](${url('/alpha/react/en.md')}): every chapter in one document`,
      `- [Whole guide: React, Español](${url('/alpha/react/es.md')}): every chapter in one document`,
      `- [Whole guide: Vue, English](${url('/alpha/vue/en.md')}): every chapter in one document`,
      `- [Whole guide: Vue, Français](${url('/alpha/vue/fr.md')}): every chapter in one document`,
      `- [One](${url('/alpha/react/en/one.md')}): About One`,
      `- [Two](${url('/alpha/react/en/two.md')}): About Two`,
      `- [Three](${url('/alpha/react/en/three.md')}): About Three`,
      '',
    ].join('\n'),
  );
});

test('llms.txt lists draft guides when drafts are included', () => {
  const txt = llmsTxt(index, { includeDrafts: true });
  expect(txt.indexOf('## beta guide')).toBeGreaterThan(-1);
  expect(txt.indexOf('## beta guide')).toBeLessThan(
    txt.indexOf('## alpha guide'),
  );
  expect(txt).toContain(`- [Beta one](${url('/beta/react/en/one.md')})`);
});

test('documents end with exactly one newline', () => {
  const documents = [
    chapterMarkdown(index, chapter('en', 'one')),
    chapterMarkdown(index, chapter('en', 'three')),
    guideMarkdown(index, getGuide(index, 'alpha')!),
    wholeGuideMarkdown(index, {
      guide: 'alpha',
      framework: 'vue',
      language: 'fr',
    })!,
    llmsTxt(index, { includeDrafts: true }),
  ];
  for (const md of documents) {
    expect(md).toMatch(/[^\n]\n$/);
  }
});
