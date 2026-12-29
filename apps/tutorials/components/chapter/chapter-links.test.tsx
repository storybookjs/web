import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Chapter, Guide } from '../../lib/content';
import type {
  ChapterFrontmatter,
  GuideFrontmatter,
} from '../../lib/content/schema';
import { getDictionary } from '../../lib/i18n/get-dictionary';
import { ChapterLinks } from './chapter-links';

function guide(frontmatter: Partial<GuideFrontmatter>): Guide {
  return {
    slug: 'alpha',
    href: '/alpha/',
    body: '',
    filePath: 'alpha/index.mdx',
    frontmatter: {
      title: 'Alpha',
      description: 'The alpha guide',
      heroDescription: 'Hero',
      overview: 'Overview',
      order: 1,
      themeColor: '#000',
      toc: ['one'],
      ...frontmatter,
    },
  };
}

function chapter(frontmatter: Partial<ChapterFrontmatter>): Chapter {
  return {
    guide: 'alpha',
    framework: 'react',
    language: 'en',
    chapter: 'one',
    href: '/alpha/react/en/one/',
    body: '',
    filePath: 'alpha/react/en/one.mdx',
    frontmatter: { title: 'One', description: 'About One', ...frontmatter },
  };
}

const repository = 'https://github.com/storybookjs/droppy-ds';

/** The links ChapterLinks renders, in order, with their text */
function links(guideOf: Guide, chapterOf: Chapter) {
  const html = renderToStaticMarkup(
    <ChapterLinks
      chapter={chapterOf}
      dictionary={getDictionary('en')}
      guide={guideOf}
    />,
  );
  const anchors = html.match(/<a [^>]*>.*?<\/a>/g) ?? [];
  return anchors.map((anchor) => ({
    href: (/href="[^"]*"/.exec(anchor)?.[0] ?? '')
      .slice('href="'.length, -1)
      .replace(/&amp;/g, '&'),
    text: anchor.replace(/<[^>]+>/g, '').trim(),
  }));
}

test('a branch links to that branch of the guide’s repository', () => {
  expect(
    links(
      guide({ codeGithubUrl: repository }),
      chapter({ branch: 'chapter-2' }),
    ),
  ).toEqual([
    {
      href: `${repository}/tree/chapter-2`,
      text: 'Keep your code in sync with this chapter. View the chapter-2 branch on GitHub.',
    },
  ]);
});

test('a branch name keeps its slashes and escapes characters URLs reserve', () => {
  const [link] = links(
    guide({ codeGithubUrl: repository }),
    chapter({ branch: 'chapters/2#draft' }),
  );
  expect(link?.href).toBe(`${repository}/tree/chapters/2%23draft`);
});

test('a commit links to that commit of the guide’s repository', () => {
  expect(
    links(guide({ codeGithubUrl: repository }), chapter({ commit: '1e576c5' })),
  ).toEqual([
    {
      href: `${repository}/commit/1e576c5`,
      text: 'Keep your code in sync with this chapter. View 1e576c5 on GitHub.',
    },
  ]);
});

test('without a repository, a branch or commit adds no link', () => {
  expect(links(guide({}), chapter({ branch: 'chapter-2' }))).toEqual([]);
  expect(links(guide({}), chapter({ commit: '1e576c5' }))).toEqual([]);
});

test('share text adds a link to share the guide, after the code link', () => {
  const [code, share] = links(
    guide({ codeGithubUrl: repository, twitterShareText: 'Learning!' }),
    chapter({ branch: 'chapter-2' }),
  );
  expect(code?.href).toBe(`${repository}/tree/chapter-2`);
  expect(share?.href).toMatch(/^https:\/\/twitter\.com\/intent\/tweet\?/);
  expect(share?.href).toContain('text=Learning!');
});
