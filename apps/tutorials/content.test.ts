import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Root, RootContent } from 'mdast';
import { serialize } from 'next-mdx-remote/serialize';
import { visit } from 'unist-util-visit';
import { MDXRemoteOptionsWithDiffCopy } from '@repo/ui';
import { beforeAll, expect, onTestFinished, test, vi } from 'vitest';
import { getChapters, getGuides, loadContent } from './lib/content';
import { isTranslationUpToDate } from './lib/content/translation-status';
import { compileTutorialMdx, tutorialMdxComponents } from './lib/mdx/compile';
import {
  type MdxJsxFlowElement,
  remarkSnippetGroups,
  type SnippetBlock,
} from './lib/mdx/remark-snippet-groups';
import { resolveHref } from './lib/mdx/resolve-href';

const appRoot = path.dirname(fileURLToPath(import.meta.url));
const publicRoot = path.join(appRoot, 'public');
const index = loadContent(path.join(appRoot, 'content'));

const withDrafts = { includeDrafts: true };
const guides = getGuides(index, withDrafts);
const chapters = getChapters(index, withDrafts);
const draftGuides = new Set(
  guides.filter((guide) => guide.frontmatter.draft).map((guide) => guide.slug),
);

interface ContentFile {
  /** Relative to the content root */
  filePath: string;
  guide: string;
  /** MDX without frontmatter */
  body: string;
}

const files: ContentFile[] = [
  ...guides.map(({ filePath, slug, body }) => ({
    filePath,
    guide: slug,
    body,
  })),
  ...chapters.map(({ filePath, guide, body }) => ({ filePath, guide, body })),
];
const bodyOf = (filePath: string): string =>
  files.find((file) => file.filePath === filePath)?.body ?? '';

/** The syntax tree of an MDX body, as the site's MDX options parse it */
async function parse(body: string): Promise<Root> {
  let tree: Root | undefined;
  const keepTree = () => (parsed: Root) => {
    tree = parsed;
  };
  await serialize(body, {
    mdxOptions: {
      ...MDXRemoteOptionsWithDiffCopy?.mdxOptions,
      remarkPlugins: [
        ...(MDXRemoteOptionsWithDiffCopy?.mdxOptions?.remarkPlugins ?? []),
        keepTree,
      ],
      rehypePlugins: [],
    },
  });
  if (!tree) throw new Error('The MDX was not parsed');
  return tree;
}

/** Each file's tree, or why it does not parse (the compile test reports that) */
const trees = new Map<string, Root | Error>();
beforeAll(async () => {
  for (const file of files) {
    trees.set(
      file.filePath,
      await parse(file.body).catch((error: unknown) =>
        error instanceof Error ? error : new Error(String(error)),
      ),
    );
  }
}, 60_000);

function treeOf(file: ContentFile): Root {
  const tree = trees.get(file.filePath);
  if (tree instanceof Error || !tree) {
    throw new Error(`${file.filePath} does not parse`, { cause: tree });
  }
  return tree;
}

type JsxElement = Extract<
  RootContent,
  { type: 'mdxJsxFlowElement' | 'mdxJsxTextElement' }
>;

const isJsx = (node: { type: string }): node is JsxElement =>
  node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';

/** The text of a node and its descendants */
function textOf(node: Root | RootContent): string {
  if (node.type === 'text') return node.value;
  if (!('children' in node)) return '';
  return (node.children as RootContent[]).map(textOf).join('');
}

/** String attributes of a JSX element, by name */
function attributesOf(node: JsxElement): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const attribute of node.attributes) {
    if (
      attribute.type === 'mdxJsxAttribute' &&
      typeof attribute.value === 'string'
    ) {
      attributes[attribute.name] = attribute.value;
    }
  }
  return attributes;
}

interface Reference {
  /** Root-relative URL as written, e.g. '/intro-to-storybook/demo.mp4' */
  url: string;
  /** Where it was found, e.g. `Markdown image`, `<Video src>`, `<img src> in <Badge>` */
  kind: string;
}

/**
 * The URLs a tree references, from Markdown images, links and definitions
 * and from the `src`, `poster` and `href` attributes of JSX elements
 * (components such as `Video` as well as raw `img`, `source`, `video` and
 * `a` elements, wherever they are nested).
 */
function referencesOf(tree: Root): Reference[] {
  const references: Reference[] = [];
  const walk = (node: Root | RootContent, jsxAncestor: string | null): void => {
    if (node.type === 'image' || node.type === 'link') {
      references.push({ url: node.url, kind: `Markdown ${node.type}` });
    } else if (node.type === 'definition') {
      references.push({ url: node.url, kind: 'Markdown definition' });
    } else if (isJsx(node) && node.name) {
      const attributes = attributesOf(node);
      for (const name of ['src', 'poster', 'href']) {
        if (attributes[name] === undefined) continue;
        references.push({
          url: attributes[name],
          kind: `<${node.name} ${name}>${jsxAncestor ? ` in <${jsxAncestor}>` : ''}`,
        });
      }
    }
    if ('children' in node) {
      const ancestor = isJsx(node) && node.name ? node.name : jsxAncestor;
      for (const child of node.children) walk(child, ancestor);
    }
  };
  walk(tree, null);
  return references;
}

/**
 * The file a root-relative URL with a file extension points to, under
 * `public/`, or null for any other URL. A URL whose escapes do not decode
 * throws, naming the content file it was found in.
 */
function assetPath(url: string, filePath: string): string | null {
  if (!url.startsWith('/') || url.startsWith('//')) return null;
  let pathname: string;
  try {
    pathname = decodeURI(url.replace(/[?#].*$/, ''));
  } catch (error) {
    throw new Error(`${filePath}: malformed URL ${url}`, { cause: error });
  }
  const lastSegment = pathname.slice(pathname.lastIndexOf('/') + 1);
  return lastSegment.includes('.') ? pathname : null;
}

const isPublicFile = (pathname: string): boolean => {
  const filePath = path.join(publicRoot, pathname);
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
};

/** Asset references of the files that point to no file in `public/`, as 'file: url' */
function missingAssets(of: ContentFile[]): string[] {
  return of.flatMap((file) =>
    referencesOf(treeOf(file)).flatMap(({ url }) => {
      const pathname = assetPath(url, file.filePath);
      return pathname && !isPublicFile(pathname)
        ? [`${file.filePath}: ${url}`]
        : [];
    }),
  );
}

const publishedFiles = files.filter((file) => !draftGuides.has(file.guide));
const draftFiles = files.filter((file) => draftGuides.has(file.guide));

test('there are 4 guides and 319 chapters', () => {
  expect(guides.map((guide) => guide.slug).sort()).toEqual([
    'ai-ready-design-systems',
    'intro-to-storybook',
    'ui-testing-handbook',
    'visual-testing-handbook',
  ]);
  expect(chapters).toHaveLength(319);
  expect([...draftGuides]).toEqual(['ai-ready-design-systems']);
});

test.each(files.map((file) => file.filePath))(
  '%s compiles',
  async (filePath) => {
    await expect(compileTutorialMdx(bodyOf(filePath))).resolves.toBeDefined();
  },
  30_000,
);

test('asset references are found in Markdown, components and raw elements', async () => {
  const tree = await parse(`
![Alt](/a/image.png)

<Video src="/a/recording.mp4" />

<video poster="/a/poster.jpg">
  <source src="/a/source.mp4" />
</video>

<Badges>
  <Badge>
    <img src="/a/logo.svg" /> Name
  </Badge>
</Badges>

[Download](/a/file.zip) and [a page](/a/page)
`);

  expect(
    referencesOf(tree).map(({ url, kind }) => [
      assetPath(url, 'fixture.mdx'),
      kind,
    ]),
  ).toEqual([
    ['/a/image.png', 'Markdown image'],
    ['/a/recording.mp4', '<Video src>'],
    ['/a/poster.jpg', '<video poster>'],
    ['/a/source.mp4', '<source src> in <video>'],
    ['/a/logo.svg', '<img src> in <Badge>'],
    ['/a/file.zip', 'Markdown link'],
    [null, 'Markdown link'],
  ]);
});

test('a malformed asset URL fails, naming the file and the URL', () => {
  expect(() => assetPath('/a/%E0%A4%A.png', 'guide/index.mdx')).toThrow(
    new Error('guide/index.mdx: malformed URL /a/%E0%A4%A.png'),
  );
});

test('asset references in published guides resolve to files in public/', () => {
  const kinds = new Set(
    publishedFiles.flatMap((file) =>
      referencesOf(treeOf(file))
        .filter(({ url }) => assetPath(url, file.filePath))
        .map(({ kind }) => kind),
    ),
  );
  // Each way content references an asset today is covered
  expect([...kinds]).toEqual(
    expect.arrayContaining([
      'Markdown image',
      '<Video src>',
      '<img src>',
      '<img src> in <Badge>',
    ]),
  );

  expect(missingAssets(publishedFiles)).toEqual([]);
});

test('no root-relative URL has repeated slashes in its path', () => {
  let rootRelative = 0;
  const repeated = files.flatMap((file) =>
    referencesOf(treeOf(file)).flatMap(({ url, kind }) => {
      if (!url.startsWith('/') || url.startsWith('//')) return [];
      rootRelative++;
      const pathname = url.replace(/[?#].*$/, '');
      return pathname.includes('//')
        ? [`${file.filePath}: ${kind} ${url}`]
        : [];
    }),
  );

  expect(rootRelative).toBeGreaterThan(0);
  expect(repeated).toEqual([]);
});

test('missing assets in draft guides are reported, not failures', () => {
  const warn = vi.spyOn(console, 'warn');
  onTestFinished(() => {
    warn.mockRestore();
  });

  const missing = missingAssets(draftFiles);
  if (missing.length > 0) {
    // eslint-disable-next-line no-console -- The report is what this test is for
    console.warn(
      `Draft guides reference files missing from public/:\n  ${missing.join('\n  ')}`,
    );
  }

  expect(draftFiles.length).toBeGreaterThan(0);
  // A known gap until the image is added
  const droppy =
    'ai-ready-design-systems/index.mdx: /ai-ready-ds-guide/droppy.png';
  expect(missing.includes(droppy)).toBe(
    !isPublicFile('/ai-ready-ds-guide/droppy.png'),
  );
  for (const reference of missing) {
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(reference));
  }
});

test('links to tutorial pages resolve to a guide or chapter', () => {
  const pagesOf = (includeDrafts: boolean) =>
    new Set([
      '/',
      ...getGuides(index, { includeDrafts }).map((guide) => guide.href),
      ...getChapters(index, { includeDrafts }).map((chapter) => chapter.href),
    ]);
  const publishedPages = pagesOf(false);
  const allPages = pagesOf(true);

  let internalLinks = 0;
  const broken = files.flatMap((file) => {
    const pages = draftGuides.has(file.guide) ? allPages : publishedPages;
    return referencesOf(treeOf(file)).flatMap(({ url, kind }) => {
      const isLink =
        kind === 'Markdown link' ||
        kind === 'Markdown definition' ||
        kind.startsWith('<a href>');
      if (!isLink) return [];
      const { href, internal } = resolveHref(url);
      if (!internal) return [];
      internalLinks++;
      const pathname = href.replace(/[?#].*$/, '');
      return pages.has(pathname) ? [] : [`${file.filePath}: ${url}`];
    });
  });

  expect(internalLinks).toBeGreaterThan(0);
  expect(broken).toEqual([]);
});

test('every framework and language directory has a translation-status entry', () => {
  const translations = new Map(
    chapters.map(({ guide, framework, language }) => [
      `${guide}/${framework}/${language}`,
      { guide, framework, language },
    ]),
  );
  const missing = [...translations]
    .filter(
      ([, translation]) => isTranslationUpToDate(translation) === undefined,
    )
    .map(([key]) => key);

  expect(translations.size).toBeGreaterThan(0);
  expect(missing).toEqual([]);
});

test('every toc entry exists in at least one framework and language of its guide', () => {
  const missing = guides.flatMap((guide) => {
    const slugs = new Set(
      chapters
        .filter((chapter) => chapter.guide === guide.slug)
        .map((chapter) => chapter.chapter),
    );
    return guide.frontmatter.toc
      .filter((entry) => !slugs.has(entry))
      .map((entry) => `${guide.slug}: ${entry}`);
  });

  expect(missing).toEqual([]);
});

test('frontmatter cover, thumbnail and Open Graph images exist', () => {
  const images = guides.flatMap((guide) => [
    guide.frontmatter.coverImagePath ?? `${guide.slug}: no coverImagePath`,
    guide.frontmatter.thumbImagePath ?? `${guide.slug}: no thumbImagePath`,
    `/${guide.slug}/opengraph-cover.jpg`,
  ]);

  expect(images.filter((image) => !isPublicFile(image))).toEqual([]);
});

test('no fence has an unquoted packageManager meta', () => {
  const unquoted = files.flatMap((file) => {
    const found: string[] = [];
    visit(treeOf(file), 'code', (node) => {
      if (/(?:^|\s)packageManager=(?!")/.test(node.meta ?? '')) {
        found.push(`${file.filePath}: ${node.lang ?? ''} ${node.meta ?? ''}`);
      }
    });
    return found;
  });

  expect(unquoted).toEqual([]);
});

/** The attributes of a JSX element other than `src`, as written, e.g. `width={480}` */
function propsOtherThanSrc(node: JsxElement): string {
  const props = node.attributes.flatMap((attribute) => {
    if (attribute.type !== 'mdxJsxAttribute') return [`{${attribute.value}}`];
    if (attribute.name === 'src') return [];
    if (attribute.value === null || attribute.value === undefined) {
      return [attribute.name];
    }
    return typeof attribute.value === 'string'
      ? [`${attribute.name}=${JSON.stringify(attribute.value)}`]
      : [`${attribute.name}={${attribute.value.value}}`];
  });
  return props.join(' ') || 'src only';
}

test('videos keep their width or their controls', () => {
  const counts: Record<string, number> = {};
  for (const file of files) {
    visit(treeOf(file), (node) => {
      if (!isJsx(node) || node.name !== 'Video') return;
      const props = propsOtherThanSrc(node);
      counts[props] = (counts[props] ?? 0) + 1;
    });
  }

  // 354 videos: 245 loop, 102 have a fixed width, 7 have controls
  expect(counts).toEqual({
    'src only': 245,
    'width={480}': 77,
    'width={520}': 25,
    controls: 7,
  });
});

test('every component content uses is in the component map', () => {
  const used = new Set<string>();
  const unknown = files.flatMap((file) => {
    const names = new Set<string>();
    visit(treeOf(file), (node) => {
      if (isJsx(node) && node.name && /^[A-Z]/.test(node.name)) {
        names.add(node.name);
      }
    });
    for (const name of names) used.add(name);
    return [...names]
      .filter((name) => !Object.hasOwn(tutorialMdxComponents, name))
      .map((name) => `${file.filePath}: <${name}>`);
  });

  expect(used.size).toBeGreaterThan(0);
  expect(unknown).toEqual([]);
});

test('no guide index contains a raw <h2>', () => {
  const indexes = files.filter((file) =>
    guides.some((guide) => guide.filePath === file.filePath),
  );
  const found = indexes.flatMap((file) => {
    const headings: string[] = [];
    visit(treeOf(file), (node) => {
      if (isJsx(node) && node.name === 'h2') {
        headings.push(`${file.filePath}: raw <h2>`);
      } else if (node.type === 'heading' && node.depth === 2) {
        headings.push(`${file.filePath}: ${textOf(node)}`);
      }
    });
    return headings;
  });

  // Each index has one h2, a Markdown heading
  expect(found).toEqual(
    indexes.map((file) => `${file.filePath}: What you'll build`),
  );
});

test('the AI guide’s get-started chapter has 4 snippet groups of 3', async () => {
  const tree = await parse(
    bodyOf('ai-ready-design-systems/react/en/get-started.mdx'),
  );
  remarkSnippetGroups()(tree);

  const groups: SnippetBlock[][] = [];
  visit(tree, 'mdxJsxFlowElement', (node: MdxJsxFlowElement) => {
    if (node.name !== 'CodeSnippets') return;
    groups.push(JSON.parse(attributesOf(node).blocks) as SnippetBlock[]);
  });

  expect(
    groups.map((blocks) => blocks.map((block) => block.packageManager)),
  ).toEqual([
    ['npm', 'pnpm', 'yarn'],
    ['npm', 'pnpm', 'yarn'],
    ['npm', 'pnpm', 'yarn'],
    ['npm', 'pnpm', 'yarn'],
  ]);
});
