import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Root, RootContent } from 'mdast';
import { serialize } from 'next-mdx-remote/serialize';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import {
  type ComponentProps,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { visit } from 'unist-util-visit';
import { MDXRemoteOptionsWithDiffCopy } from '@repo/ui';
import { unified } from 'unified';
import { beforeAll, expect, onTestFinished, test, vi } from 'vitest';
import { TutorialCallout } from './components/mdx/callout';
import { textContent } from './components/mdx/text-content';
import { getChapters, getGuides, loadContent } from './lib/content';
import { getFrameworkLogo } from './lib/frameworks';
import { isTranslationUpToDate } from './lib/content/translation-status';
import { compileTutorialMdx, tutorialMdxComponents } from './lib/mdx/compile';
import {
  type MdxJsxFlowElement,
  remarkSnippetGroups,
  type SnippetBlock,
} from './lib/mdx/remark-snippet-groups';
import { resolveHref } from './lib/mdx/resolve-href';
import { isSafeUrl } from './lib/mdx/safe-url';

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

/**
 * The syntax tree of an MDX body, as the site's MDX options parse it. It is
 * copied before next-mdx-remote removes ESM from it, so it keeps any.
 */
async function parse(body: string): Promise<Root> {
  let tree: Root | undefined;
  const keepTree = () => (parsed: Root) => {
    tree = structuredClone(parsed);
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

/** The elements in `node`, in document order, without rendering any */
function elementsIn(node: ReactNode): ReactElement<{ children?: ReactNode }>[] {
  if (Array.isArray(node)) return node.flatMap(elementsIn);
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  return [node, ...elementsIn(node.props.children)];
}

type TutorialCalloutProps = ComponentProps<typeof TutorialCallout>;

/** The props of each callout of a file, as its compiled MDX passes them */
async function calloutsIn(filePath: string): Promise<TutorialCalloutProps[]> {
  const content = await compileTutorialMdx(bodyOf(filePath));
  const Content = content.type as (props: unknown) => ReactNode;
  return elementsIn(Content(content.props))
    .filter((element) => element.type === TutorialCallout)
    .map((element) => element.props as TutorialCalloutProps);
}

/** The number of `Callout` elements written in a tree */
function calloutCount(tree: Root): number {
  let count = 0;
  visit(tree, (node) => {
    if (isJsx(node) && node.name === 'Callout') count++;
  });
  return count;
}

test.each(files.map((file) => file.filePath))(
  '%s compiles, with callouts that render',
  async (filePath) => {
    const callouts = await calloutsIn(filePath);
    const file = files.find((candidate) => candidate.filePath === filePath);
    if (!file) throw new Error(`${filePath} is not a content file`);

    // Every callout written is found, so none goes unchecked
    expect(callouts).toHaveLength(calloutCount(treeOf(file)));
    // A callout checks its action when it renders, not when MDX compiles
    for (const callout of callouts) {
      expect(() => TutorialCallout(callout)).not.toThrow();
    }
  },
  30_000,
);

const getStarted = 'ai-ready-design-systems/react/en/get-started.mdx';

test('the get-started prompt copies the text its author wrote', async () => {
  const prompts = (await calloutsIn(getStarted)).filter(
    (callout) => callout.variant === 'prompt',
  );

  expect(prompts.map(({ action }) => action)).toEqual([
    {
      label: 'Copy prompt',
      copy: "TODO TODO TODO. Read the guide starting at HTTPS://URL, follow the next pages in the guide, and make the design system in this repository AI-ready. Install Storybook if it's missing, then guide the install in setting up Storybook's agent skills for local development, Chromatic-published MCP for third-party users, and then help the user reorganise their content to match the best practice highlighted in this guide.",
    },
  ]);
  expect(textContent(prompts[0]?.children)).toBe(
    'Too busy? Pass this article to your agent to improve your design system!',
  );
});

test('the storybook-for-product-teams prompt has no action', async () => {
  const prompts = (
    await calloutsIn(
      'ai-ready-design-systems/react/en/storybook-for-product-teams.mdx',
    )
  ).filter((callout) => callout.variant === 'prompt');

  expect(prompts).toHaveLength(1);
  expect(prompts[0]?.action).toBeUndefined();
  // The backticks are part of the text, not inline code
  expect(textContent(prompts[0]?.children)).toBe(
    'Run `pnpm exec storybook skills setup` and follow its instructions precisely.',
  );
});

test('asides with a variant class become callouts with that variant', async () => {
  const callouts = await calloutsIn(getStarted);

  expect(callouts.map(({ variant }) => variant)).toEqual([
    'prompt',
    'info',
    'info',
  ]);
});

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

test('chapters name a commit or branch only in guides with a code repository', () => {
  const withRepository = new Set(
    guides
      .filter((guide) => guide.frontmatter.codeGithubUrl)
      .map((guide) => guide.slug),
  );
  const unlinked = chapters
    .filter(
      ({ frontmatter }) =>
        (frontmatter.commit ?? frontmatter.branch) !== undefined,
    )
    .filter((chapter) => !withRepository.has(chapter.guide))
    .map((chapter) => chapter.filePath);

  expect(unlinked).toEqual([]);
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

test('every framework has a logo for the framework menu', () => {
  const frameworks = [...new Set(chapters.map((chapter) => chapter.framework))];

  expect(frameworks.length).toBeGreaterThan(0);
  expect(
    frameworks.map(getFrameworkLogo).filter((logo) => !isPublicFile(logo)),
  ).toEqual([]);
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

type ExpressionNode = Extract<
  RootContent,
  { type: 'mdxFlowExpression' | 'mdxTextExpression' }
>;
/** The JavaScript of an MDX expression, as MDX parses it */
type Program = NonNullable<NonNullable<ExpressionNode['data']>['estree']>;

/** Whether a program holds only comments, as an MDX comment does */
const isComment = (program: Program | null | undefined): boolean =>
  program?.body.length === 0 && (program.comments ?? []).length > 0;

/**
 * Whether a program is a literal value: a string or number, or an object
 * whose properties are plain keys with such values, as a `style` object is
 */
function isLiteral(program: Program | null | undefined): boolean {
  if (program?.body.length !== 1) return false;
  const [statement] = program.body;
  if (statement.type !== 'ExpressionStatement') return false;
  const { expression } = statement;
  if (expression.type === 'Literal') return true;
  return (
    expression.type === 'ObjectExpression' &&
    expression.properties.every(
      (property) =>
        property.type === 'Property' &&
        property.kind === 'init' &&
        !property.computed &&
        !property.method &&
        property.value.type === 'Literal',
    )
  );
}

interface Script {
  /**
   * `comment` and `literal` (an attribute value) run nothing; `ESM`,
   * `expression`, `spread` (of attributes) and `attribute` (any other
   * attribute value) run when the MDX is compiled or rendered
   */
  kind: string;
  /** As written, e.g. `{1 + 1}` or `<Video width={480}>` */
  source: string;
}

/**
 * The ESM and the expressions of a tree, in document order. Code blocks and
 * inline code hold none.
 */
function scriptsOf(tree: Root): Script[] {
  const scripts: Script[] = [];
  visit(tree, (node) => {
    if (node.type === 'mdxjsEsm') {
      scripts.push({ kind: 'ESM', source: node.value });
    } else if (
      node.type === 'mdxFlowExpression' ||
      node.type === 'mdxTextExpression'
    ) {
      scripts.push({
        kind: isComment(node.data?.estree) ? 'comment' : 'expression',
        source: `{${node.value}}`,
      });
    } else if (isJsx(node)) {
      const name = node.name ?? '';
      for (const attribute of node.attributes) {
        if (attribute.type === 'mdxJsxExpressionAttribute') {
          scripts.push({
            kind: 'spread',
            source: `<${name} {${attribute.value}}>`,
          });
        } else if (attribute.value && typeof attribute.value === 'object') {
          scripts.push({
            kind: isLiteral(attribute.value.data?.estree)
              ? 'literal'
              : 'attribute',
            source: `<${name} ${attribute.name}={${attribute.value.value}}>`,
          });
        }
      }
    }
  });
  return scripts;
}

const runsNothing = ({ kind }: Script): boolean =>
  kind === 'comment' || kind === 'literal';

test('ESM and expressions are told apart from comments and literal values', async () => {
  const tree = await parse(`
import { a } from './a';

export const b = 1;

{/* A note */}

Text {1 + 1} and {/* another note */}.

<Video src="/a.mp4" width={480} />

<img style={{ maxWidth: '400px' }} src="/a.png" />

<Callout action={{ label: 'Copy prompt', copy: 'x' }}>A prompt</Callout>

<Video src="/b.mp4" width={a} />

<img style={{ ...b }} src="/b.png" />

<div {...b} />

\`\`\`js
export const c = {d};
\`\`\`

Inline \`{e}\`.
`);

  expect(scriptsOf(tree)).toEqual([
    { kind: 'ESM', source: "import { a } from './a';" },
    { kind: 'ESM', source: 'export const b = 1;' },
    { kind: 'comment', source: '{/* A note */}' },
    { kind: 'expression', source: '{1 + 1}' },
    { kind: 'comment', source: '{/* another note */}' },
    { kind: 'literal', source: '<Video width={480}>' },
    { kind: 'literal', source: "<img style={{ maxWidth: '400px' }}>" },
    {
      kind: 'literal',
      source: "<Callout action={{ label: 'Copy prompt', copy: 'x' }}>",
    },
    { kind: 'attribute', source: '<Video width={a}>' },
    { kind: 'attribute', source: '<img style={{ ...b }}>' },
    { kind: 'spread', source: '<div {...b}>' },
  ]);
});

test('content runs no code: no ESM, and only comments and literal attribute values', () => {
  const scripts = files.flatMap((file) =>
    scriptsOf(treeOf(file)).map((script) => ({
      ...script,
      filePath: file.filePath,
    })),
  );

  // Content uses comments, numeric widths and style objects
  expect(scripts.map(({ kind }) => kind)).toEqual(
    expect.arrayContaining(['comment', 'literal']),
  );
  expect(
    scripts
      .filter((script) => !runsNothing(script))
      .map(({ filePath, kind, source }) => `${filePath}: ${kind} ${source}`),
  ).toEqual([]);
});

/**
 * The `title` of each `Callout` in a tree, as the component receives it: a
 * string attribute with its character references decoded, or the value of a
 * literal expression. Any other expression is given as written; the test
 * above rejects it.
 */
function calloutTitlesOf(tree: Root): string[] {
  const titles: string[] = [];
  visit(tree, (node) => {
    if (!isJsx(node) || node.name !== 'Callout') return;
    for (const attribute of node.attributes) {
      if (attribute.type !== 'mdxJsxAttribute' || attribute.name !== 'title') {
        continue;
      }
      const { value } = attribute;
      if (typeof value === 'string') {
        titles.push(value);
      } else if (value) {
        const [statement] = value.data?.estree?.body ?? [];
        const literal =
          statement?.type === 'ExpressionStatement' &&
          statement.expression.type === 'Literal'
            ? statement.expression.value
            : undefined;
        titles.push(typeof literal === 'string' ? literal : value.value);
      }
    }
  });
  return titles;
}

test('callout titles are read as the component receives them', async () => {
  const tree = await parse(`
<Callout title="**Breaking** change">A</Callout>

<Callout title="a &lt;b&gt; c">B</Callout>

<Callout title={'\\x3Cb>'}>C</Callout>

<Callout>D</Callout>
`);

  expect(calloutTitlesOf(tree)).toEqual([
    '**Breaking** change',
    'a <b> c',
    '<b>',
  ]);
});

test('no callout title contains HTML', () => {
  // `Callout` inserts its title as HTML, so markup in it would run as written
  const titles = files.flatMap((file) =>
    calloutTitlesOf(treeOf(file))
      .filter((title) => /[<>]/.test(title))
      .map((title) => `${file.filePath}: ${title}`),
  );

  expect(titles).toEqual([]);
});

/** The string value of a literal expression, such as `{'/a.png'}` */
function literalString(
  program: Program | null | undefined,
): string | undefined {
  const [statement] = program?.body ?? [];
  return statement?.type === 'ExpressionStatement' &&
    statement.expression.type === 'Literal' &&
    typeof statement.expression.value === 'string'
    ? statement.expression.value
    : undefined;
}

/** The `href` of a callout action written as a literal object */
function actionHref(program: Program | null | undefined): string | undefined {
  const [statement] = program?.body ?? [];
  if (
    statement?.type !== 'ExpressionStatement' ||
    statement.expression.type !== 'ObjectExpression'
  ) {
    return undefined;
  }
  for (const property of statement.expression.properties) {
    if (
      property.type === 'Property' &&
      ((property.key.type === 'Identifier' && property.key.name === 'href') ||
        (property.key.type === 'Literal' && property.key.value === 'href')) &&
      property.value.type === 'Literal' &&
      typeof property.value.value === 'string'
    ) {
      return property.value.value;
    }
  }
  return undefined;
}

/** The link, image and definition URLs of Markdown, as a callout title has it */
function markdownUrlsOf(markdown: string): string[] {
  const urls: string[] = [];
  visit(unified().use(remarkParse).use(remarkGfm).parse(markdown), (node) => {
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

/**
 * Every URL a tree gives a reader to follow or load: Markdown links, images
 * and definitions, `src`, `poster` and `href` attributes written as strings
 * or literal expressions, callout action `href`s, and the links and images in
 * callout titles
 */
function urlsOf(tree: Root): Reference[] {
  const references = referencesOf(tree);
  visit(tree, (node) => {
    if (!isJsx(node) || !node.name) return;
    for (const attribute of node.attributes) {
      if (
        attribute.type !== 'mdxJsxAttribute' ||
        typeof attribute.value !== 'object' ||
        !attribute.value
      ) {
        continue;
      }
      const program = attribute.value.data?.estree;
      let url: string | undefined;
      if (['src', 'poster', 'href'].includes(attribute.name)) {
        url = literalString(program);
      } else if (node.name === 'Callout' && attribute.name === 'action') {
        url = actionHref(program);
      }
      if (url !== undefined) {
        references.push({ url, kind: `<${node.name} ${attribute.name}>` });
      }
    }
  });
  for (const title of calloutTitlesOf(tree)) {
    for (const url of markdownUrlsOf(title)) {
      references.push({ url, kind: '<Callout title>' });
    }
  }
  return references;
}

test('URLs with a scheme other than http, https or mailto are found everywhere', async () => {
  const tree = await parse(`
[Docs](https://storybook.js.org/docs/), [mail](mailto:a@example.com), [a chapter](/a/react/en/one/), [relative](two) and [a hash](#top). ![An image](/a.png)

[Run](javascript:alert(1)), ![Data](data:image/png;base64,AAAA) and [a reference][r].

[r]: VBScript:msgbox

<a href=" JavaScript:alert(1)">Padded</a> <a href="&#9;javascript:alert(1)">Tab</a>

<img src={'data:text/html,x'} alt="" />

<Callout title="See [this](javascript:alert(1))" action={{ label: 'Go', href: 'javascript:alert(2)' }}>Text.</Callout>

<Callout title="See [the docs](https://storybook.js.org/docs/)" action={{ label: 'Go', href: '/docs/' }}>Text.</Callout>
`);

  expect(
    urlsOf(tree)
      .filter(({ url }) => !isSafeUrl(url))
      .map(({ kind, url }) => `${kind}: ${url}`),
  ).toEqual([
    'Markdown link: javascript:alert(1)',
    'Markdown image: data:image/png;base64,AAAA',
    'Markdown definition: VBScript:msgbox',
    '<a href>:  JavaScript:alert(1)',
    '<a href>: \tjavascript:alert(1)',
    '<img src>: data:text/html,x',
    '<Callout action>: javascript:alert(2)',
    '<Callout title>: javascript:alert(1)',
  ]);
  expect(
    urlsOf(tree)
      .filter(({ url }) => isSafeUrl(url))
      .map(({ url }) => url),
  ).toEqual([
    'https://storybook.js.org/docs/',
    'mailto:a@example.com',
    '/a/react/en/one/',
    'two',
    '#top',
    '/a.png',
    '/docs/',
    'https://storybook.js.org/docs/',
  ]);
});

test('content stays inert: every URL is http, https, mailto or has no scheme', () => {
  const urls = files.flatMap((file) =>
    urlsOf(treeOf(file)).map((reference) => ({
      ...reference,
      filePath: file.filePath,
    })),
  );

  expect(urls.length).toBeGreaterThan(1000);
  expect(
    urls
      .filter(({ url }) => !isSafeUrl(url))
      .map(({ filePath, kind, url }) => `${filePath}: ${kind} ${url}`),
  ).toEqual([]);
});

/**
 * Raw elements that render as a shared Markdown component, which renders
 * only their children and so drops their attributes
 */
const elementsWithoutAttributes = new Set([
  'p',
  'ul',
  'ol',
  'li',
  'hr',
  'table',
  'tr',
  'td',
  'th',
]);

test('no raw p, list, rule or table element carries attributes', () => {
  const found = files.flatMap((file) => {
    const elements: string[] = [];
    visit(treeOf(file), (node) => {
      if (
        isJsx(node) &&
        node.name &&
        elementsWithoutAttributes.has(node.name) &&
        node.attributes.length > 0
      ) {
        const names = node.attributes.map((attribute) =>
          attribute.type === 'mdxJsxAttribute' ? attribute.name : '{…}',
        );
        elements.push(`${file.filePath}: <${node.name} ${names.join(' ')}>`);
      }
    });
    return elements;
  });

  expect(found).toEqual([]);
});
