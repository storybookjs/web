import path from 'node:path';
import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { expect, test } from 'vitest';
import { absoluteUrl } from './lib/base-path';
import {
  getChapters,
  getGuides,
  getTocEntries,
  getTranslations,
  type Guide,
  loadContent,
} from './lib/content';
import {
  chapterMarkdown,
  guideMarkdown,
  llmsTxt,
  wholeGuideMarkdown,
} from './lib/markdown/documents';
import { markdownUrl, wholeGuideHref } from './lib/markdown/urls';

const appRoot = path.dirname(fileURLToPath(import.meta.url));
const index = loadContent(path.join(appRoot, 'content'));

interface MarkdownDocument {
  /** What the document is, for failure messages */
  name: string;
  markdown: string;
}

/** Every Markdown document of a set of guides */
function documentsOf(guides: Guide[]): MarkdownDocument[] {
  const slugs = new Set(guides.map((guide) => guide.slug));
  const chapters = index.chapters.filter((chapter) => slugs.has(chapter.guide));
  return [
    ...guides.map((guide) => ({
      name: markdownUrl(guide.href),
      markdown: guideMarkdown(index, guide),
    })),
    ...guides.flatMap((guide) =>
      getTranslations(index, guide.slug).map((translation) => ({
        name: absoluteUrl(
          wholeGuideHref(
            guide.slug,
            translation.framework,
            translation.language,
          ),
        ),
        markdown: wholeGuideMarkdown(index, {
          guide: guide.slug,
          ...translation,
        })!,
      })),
    ),
    ...chapters.map((chapter) => ({
      name: markdownUrl(chapter.href),
      markdown: chapterMarkdown(index, chapter),
    })),
  ];
}

const publishedGuides = getGuides(index, { includeDrafts: false });
const draftGuides = getGuides(index, { includeDrafts: true }).filter(
  (guide) => guide.frontmatter.draft,
);

/** Generated once: converting every chapter, alone and in its whole guide, takes a while */
let published: MarkdownDocument[] | undefined;
const publishedDocuments = () => {
  published ??= [
    ...documentsOf(publishedGuides),
    {
      name: absoluteUrl('/llms.txt'),
      markdown: llmsTxt(index, { includeDrafts: false }),
    },
  ];
  return published;
};

const timeout = 120_000;

const parser = unified().use(remarkParse).use(remarkGfm);

/** The Markdown with code blocks and inline code blanked out */
function outsideCode(markdown: string): string {
  const tree = parser.parse(markdown);
  let text = markdown;
  visit(tree, ['code', 'inlineCode'], (node) => {
    const start = node.position!.start.offset!;
    const end = node.position!.end.offset!;
    text = text.slice(0, start) + ' '.repeat(end - start) + text.slice(end);
  });
  return text;
}

/** The URLs of the document's links, images and link definitions */
function urlsOf(markdown: string): string[] {
  const urls: string[] = [];
  visit(parser.parse(markdown), (node) => {
    if (
      node.type === 'link' ||
      node.type === 'image' ||
      node.type === 'definition'
    ) {
      urls.push(node.url);
    }
  });
  return urls;
}

/** JSX and MDX comments left in a document, outside code */
function jsxFailures(documents: MarkdownDocument[]): string[] {
  return documents.flatMap(({ name, markdown }) => {
    const text = outsideCode(markdown);
    const failures: string[] = [];
    const element = /<[A-Z][^\s>]*/.exec(text);
    if (element) failures.push(`${name}: ${element[0]}`);
    if (text.includes('{/*')) failures.push(`${name}: {/*`);
    return failures;
  });
}

test(
  'published documents contain no JSX or MDX comments outside code',
  () => {
    expect(jsxFailures(publishedDocuments())).toEqual([]);
  },
  timeout,
);

test(
  'draft guides’ documents convert without JSX',
  () => {
    // No guide is a draft now; this checks any guide marked as one later
    expect(jsxFailures(documentsOf(draftGuides))).toEqual([]);
  },
  timeout,
);

test(
  'every link and image URL is absolute or a hash',
  () => {
    const failures = publishedDocuments().flatMap(({ name, markdown }) =>
      urlsOf(markdown)
        .filter((url) => !/^(?:[a-z][a-z\d+.-]*:|#)/i.test(url))
        .map((url) => `${name}: ${url}`),
    );
    expect(failures).toEqual([]);
  },
  timeout,
);

test(
  'every link to tutorial Markdown names a published document',
  () => {
    const generated = new Set(
      publishedDocuments().map((document) => document.name),
    );
    const tutorials = absoluteUrl('/');
    const failures = publishedDocuments().flatMap(({ name, markdown }) =>
      urlsOf(markdown)
        .map((url) => url.replace(/[?#].*$/, ''))
        .filter(
          (url) =>
            url.startsWith(tutorials) &&
            url.endsWith('.md') &&
            !generated.has(url),
        )
        .map((url) => `${name}: ${url}`),
    );
    expect(failures).toEqual([]);
  },
  timeout,
);

test(
  'titles appear as written',
  () => {
    const documents = new Map(
      publishedDocuments().map(({ name, markdown }) => [name, markdown]),
    );
    const failures: string[] = [];
    const expectIn = (name: string, expected: string) => {
      if (!documents.get(name)?.includes(expected)) {
        failures.push(`${name}: ${JSON.stringify(expected)}`);
      }
    };

    for (const chapter of getChapters(index, { includeDrafts: false })) {
      expectIn(markdownUrl(chapter.href), `# ${chapter.frontmatter.title}\n`);
    }
    for (const guide of publishedGuides) {
      const { title } = guide.frontmatter;
      expectIn(markdownUrl(guide.href), `# ${title}\n`);
      for (const translation of getTranslations(index, guide.slug)) {
        const ref = { guide: guide.slug, ...translation };
        const wholeGuide = absoluteUrl(
          wholeGuideHref(ref.guide, ref.framework, ref.language),
        );
        expectIn(wholeGuide, `# ${title}\n`);
        for (const chapter of getTocEntries(index, ref)) {
          expectIn(wholeGuide, `\n## ${chapter.frontmatter.title}\n`);
        }
      }
    }
    expect(failures).toEqual([]);
  },
  timeout,
);
