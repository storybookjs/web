import { fileURLToPath } from 'node:url';
import { toString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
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
      '## Whole guide in available languages',
      '',
      `- [React, English](${url('/alpha/react/en.md')})`,
      `- [React, Español](${url('/alpha/react/es.md')})`,
      `- [Vue, English](${url('/alpha/vue/en.md')})`,
      `- [Vue, Français](${url('/alpha/vue/fr.md')})`,
      '',
      '## Individual chapters',
      '',
      'Adjust translation in the URL based on the available options listed above.',
      '',
      `1. [One](${url('/alpha/react/en/one.md')}): About One`,
      `2. [Two](${url('/alpha/react/en/two.md')}): About Two`,
      `3. [Three](${url('/alpha/react/en/three.md')}): About Three`,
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
  expect(md.slice(md.indexOf('## Individual chapters'))).toBe(
    `## Individual chapters\n\nAdjust translation in the URL based on the available options listed above.\n\n1. [One (Vue)](${url('/alpha/vue/en/one.md')}): About One (Vue)\n`,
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

/**
 * The fixture index with Markdown syntax in the alpha guide's frontmatter
 * and in that of its React chapters
 */
const withSyntax: ContentIndex = {
  guides: index.guides.map((guide) =>
    guide.slug === 'alpha'
      ? {
          ...guide,
          frontmatter: {
            ...guide.frontmatter,
            title: 'A *b* _c_ | `d` [e] f]',
            description: '1. Not ordered',
            heroDescription: '# Hero',
            overview: '> Overview\n# also',
          },
        }
      : guide,
  ),
  chapters: index.chapters.map((entry) => {
    const frontmatter = {
      '/alpha/react/en/one/': {
        title: 'One *b* _c_ | `d` [e] f]',
        description: '# Not a heading - really',
      },
      '/alpha/react/en/two/': { title: 'Two ]x[', description: '- Not a list' },
      '/alpha/react/en/three/': { description: '> Not a quote' },
    }[entry.href];
    return frontmatter
      ? { ...entry, frontmatter: { ...entry.frontmatter, ...frontmatter } }
      : entry;
  }),
};

const syntaxTitle = String.raw`A \*b\* \_c\_ | \`d\` \[e] f]`;
const syntaxChapter = (name: string) =>
  getChapter(withSyntax, {
    guide: 'alpha',
    framework: 'react',
    language: 'en',
    chapter: name,
  })!;

test('chapter markdown writes frontmatter text as literal text', () => {
  expect(chapterMarkdown(withSyntax, syntaxChapter('one'))).toBe(
    [
      String.raw`# One \*b\* \_c\_ | \`d\` \[e] f]`,
      '',
      String.raw`\# Not a heading - really`,
      '',
      `> Chapter of ${syntaxTitle} (React, English). [Web page](${url('/alpha/react/en/one/')}) · [Whole guide as Markdown](${url('/alpha/react/en.md')})`,
      '',
      'Body of One.',
      '',
      String.raw`Next chapter: [Two \]x\[](${url('/alpha/react/en/two.md')})`,
      '',
    ].join('\n'),
  );
  expect(chapterMarkdown(withSyntax, syntaxChapter('two'))).toContain(
    String.raw`# Two ]x\[

\- Not a list
`,
  );
});

test('guide markdown writes frontmatter text as literal text', () => {
  expect(guideMarkdown(withSyntax, getGuide(withSyntax, 'alpha')!)).toBe(
    [
      `# ${syntaxTitle}`,
      '',
      String.raw`\# Hero`,
      '',
      '## Overview',
      '',
      String.raw`\> Overview`,
      String.raw`\# also`,
      '',
      'Body of the alpha guide.',
      '',
      '## Whole guide in available languages',
      '',
      `- [React, English](${url('/alpha/react/en.md')})`,
      `- [React, Español](${url('/alpha/react/es.md')})`,
      `- [Vue, English](${url('/alpha/vue/en.md')})`,
      `- [Vue, Français](${url('/alpha/vue/fr.md')})`,
      '',
      '## Individual chapters',
      '',
      'Adjust translation in the URL based on the available options listed above.',
      '',
      String.raw`1. [One \*b\* \_c\_ | \`d\` \[e\] f\]](${url('/alpha/react/en/one.md')}): # Not a heading - really`,
      String.raw`2. [Two \]x\[](${url('/alpha/react/en/two.md')}): - Not a list`,
      `3. [Three](${url('/alpha/react/en/three.md')}): > Not a quote`,
      '',
    ].join('\n'),
  );
});

test('whole guide writes frontmatter text as literal text', () => {
  expect(
    wholeGuideMarkdown(withSyntax, {
      guide: 'alpha',
      framework: 'react',
      language: 'en',
    }),
  ).toBe(
    [
      `# ${syntaxTitle}`,
      '',
      `> React, English: every chapter in one document. [Web page](${url('/alpha/')}) · [Guide overview as Markdown](${url('/alpha.md')})`,
      '',
      String.raw`\> Overview`,
      String.raw`\# also`,
      '',
      String.raw`## One \*b\* \_c\_ | \`d\` \[e] f]`,
      '',
      String.raw`\# Not a heading - really`,
      '',
      'Body of One.',
      '',
      String.raw`## Two ]x\[`,
      '',
      String.raw`\- Not a list`,
      '',
      'Body of Two.',
      '',
      '## Three',
      '',
      String.raw`\> Not a quote`,
      '',
      'Body of Three.',
      '',
    ].join('\n'),
  );
});

test('llms.txt writes frontmatter text as literal text', () => {
  const txt = llmsTxt(withSyntax, { includeDrafts: false });
  expect(txt.slice(txt.indexOf('\n## '))).toBe(
    [
      '',
      `## ${syntaxTitle}`,
      '',
      `- [Overview](${url('/alpha.md')}): 1. Not ordered`,
      `- [Whole guide: React, English](${url('/alpha/react/en.md')}): every chapter in one document`,
      `- [Whole guide: React, Español](${url('/alpha/react/es.md')}): every chapter in one document`,
      `- [Whole guide: Vue, English](${url('/alpha/vue/en.md')}): every chapter in one document`,
      `- [Whole guide: Vue, Français](${url('/alpha/vue/fr.md')}): every chapter in one document`,
      String.raw`- [One \*b\* \_c\_ | \`d\` \[e\] f\]](${url('/alpha/react/en/one.md')}): # Not a heading - really`,
      String.raw`- [Two \]x\[](${url('/alpha/react/en/two.md')}): - Not a list`,
      `- [Three](${url('/alpha/react/en/three.md')}): > Not a quote`,
      '',
    ].join('\n'),
  );
});

/** The blocks of a Markdown document as a reader sees them: type and text */
function blocksOf(markdown: string): string[] {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  return tree.children.flatMap((node) =>
    node.type === 'list'
      ? node.children.map((item) => `item: ${toString(item)}`)
      : [`${node.type}: ${toString(node)}`],
  );
}

test('frontmatter text reads back as written', () => {
  expect(
    blocksOf(
      wholeGuideMarkdown(withSyntax, {
        guide: 'alpha',
        framework: 'vue',
        language: 'en',
      })!,
    ),
  ).toEqual([
    'heading: A *b* _c_ | `d` [e] f]',
    'blockquote: Vue, English: every chapter in one document. Web page · Guide overview as Markdown',
    'paragraph: > Overview\n# also',
    'heading: One (Vue)',
    'paragraph: About One (Vue)',
    'paragraph: Body of One (Vue).',
  ]);
  expect(
    blocksOf(llmsTxt(withSyntax, { includeDrafts: false })).slice(3),
  ).toEqual([
    'heading: A *b* _c_ | `d` [e] f]',
    'item: Overview: 1. Not ordered',
    'item: Whole guide: React, English: every chapter in one document',
    'item: Whole guide: React, Español: every chapter in one document',
    'item: Whole guide: Vue, English: every chapter in one document',
    'item: Whole guide: Vue, Français: every chapter in one document',
    'item: One *b* _c_ | `d` [e] f]: # Not a heading - really',
    'item: Two ]x[: - Not a list',
    'item: Three: > Not a quote',
  ]);
});

test('a guide without chapters has no table of contents or translations', () => {
  const custom: ContentIndex = {
    guides: index.guides,
    chapters: index.chapters.filter((entry) => entry.guide !== 'alpha'),
  };
  expect(guideMarkdown(custom, getGuide(custom, 'alpha')!)).toBe(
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
    ].join('\n'),
  );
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
