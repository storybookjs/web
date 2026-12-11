import type {
  BlockContent,
  Code,
  DefinitionContent,
  Heading,
  ListItem,
  PhrasingContent,
  Root,
  RootContent,
  TableRow,
} from 'mdast';
import { toString } from 'mdast-util-to-string';
import { parseEntities } from 'parse-entities';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { absoluteUrl } from '../base-path';
import { contentValue } from '../mdx/content-values';
import { resolveHref } from '../mdx/resolve-href';
import { site } from '../site';
import { markdownUrl } from './urls';

export interface ConvertOptions {
  /** Added to every heading's depth, capped at 6 */
  headingOffset?: number;
}

type JsxElement = Extract<
  RootContent,
  { type: 'mdxJsxFlowElement' | 'mdxJsxTextElement' }
>;
type Flow = BlockContent | DefinitionContent;

/** Parses MDX as the site does */
const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);

/** Parses Markdown without MDX, as a callout reads its title */
const markdownParser = unified().use(remarkParse).use(remarkGfm);

/**
 * Where `&` is escaped: only where it would start a character reference. The
 * serialiser's own rule escapes it before any letter, which puts backslashes
 * in the query strings of link URLs.
 */
const ampersand = {
  character: '&',
  after: '(?:#(?:[xX][\\da-fA-F]+|\\d+)|[A-Za-z][A-Za-z\\d]*);',
  inConstruct: 'phrasing',
} as const;

const serializer = unified()
  .use(remarkStringify, {
    bullet: '-',
    // `_` cannot open or close emphasis inside a word, as CJK text has it
    emphasis: '*',
    fence: '`',
    fences: true,
    rule: '-',
    strong: '*',
    handlers: {
      root(node: Root, _parent, state, info) {
        state.unsafe = state.unsafe.map((pattern) =>
          pattern.character === '&' ? ampersand : pattern,
        );
        return state.containerFlow(node, info);
      },
    },
  })
  .use(remarkGfm);

/** Content a reader of the Markdown has no use for: media, forms and drafts */
const leftOut = new Set(['Video', 'NewsletterForm', 'Todo', 'iframe', 'video']);

/** Inline Markdown content, without the inline nodes MDX adds */
type MarkdownPhrasing = Exclude<
  PhrasingContent,
  { type: 'mdxJsxTextElement' | 'mdxTextExpression' }
>;

const phrasingTypes = new Set<string>([
  'break',
  'delete',
  'emphasis',
  'footnoteReference',
  'image',
  'imageReference',
  'inlineCode',
  'link',
  'linkReference',
  'strong',
  'text',
]);

const isPhrasing = (node: RootContent): node is MarkdownPhrasing =>
  phrasingTypes.has(node.type);

/** Whether a node of the MDX tree is inline, in a paragraph or a text element */
const isInlineSource = (node: RootContent): boolean =>
  isPhrasing(node) ||
  node.type === 'mdxJsxTextElement' ||
  node.type === 'mdxTextExpression';

const isJsx = (node: RootContent): node is JsxElement =>
  node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';

const isBlank = (node: RootContent): boolean =>
  node.type === 'text' && /^[ \t\r\n]*$/.test(node.value);

const isExpression = (node: RootContent): boolean =>
  node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression';

const trimStart = (value: string): string => value.replace(/^[ \t\r\n]+/, '');
const trimEnd = (value: string): string => value.replace(/[ \t\r\n]+$/, '');

/**
 * Converts the MDX body of a guide or chapter to Markdown an agent can read:
 * Markdown stays as written (code fences keep their info string), components
 * and raw HTML elements become the Markdown a reader of the page would expect,
 * and what has no use as text (videos, forms, drafts, comments) is left out.
 * Links to tutorial pages point at their Markdown, and root-relative links
 * and images are absolute URLs.
 *
 * @param source - MDX without frontmatter
 */
export function mdxToMarkdown(
  source: string,
  { headingOffset = 0 }: ConvertOptions = {},
): string {
  const tree = parser.parse(source);
  replacePre(tree, source, 1);
  const root: Root = { type: 'root', children: flow(tree.children) };

  if (headingOffset !== 0) {
    visit(root, 'heading', (heading) => {
      heading.depth = Math.min(
        6,
        Math.max(1, heading.depth + headingOffset),
      ) as Heading['depth'];
    });
  }

  return serializer.stringify(root);
}

/**
 * Markdown nodes as text, written as `mdxToMarkdown` writes its output: text
 * that Markdown would read as syntax is escaped
 */
export function toMarkdown(nodes: RootContent[]): string {
  return serializer.stringify({ type: 'root', children: nodes });
}

/**
 * The content of a container as flow content. Each block of the source
 * converts on its own; a run of inline content becomes paragraphs.
 */
function flow(children: RootContent[]): Flow[] {
  const result: Flow[] = [];
  let run: RootContent[] = [];
  for (const child of children) {
    if (isInlineSource(child)) {
      run.push(child);
      continue;
    }
    result.push(
      ...paragraphs(run.flatMap(convert)),
      ...paragraphs(convert(child)),
    );
    run = [];
  }
  result.push(...paragraphs(run.flatMap(convert)));
  return result;
}

/**
 * Converted content as flow content: each run of phrasing content becomes a
 * paragraph, so a block an inline element produced (a callout written on one
 * line, a raw `p`) splits the paragraph it was in
 */
function paragraphs(nodes: RootContent[]): Flow[] {
  const result: Flow[] = [];
  let run: PhrasingContent[] = [];
  const flush = () => {
    const children = tidy(run);
    if (children.length > 0) result.push({ type: 'paragraph', children });
    run = [];
  };
  for (const node of nodes) {
    if (isPhrasing(node)) {
      run.push(node);
    } else {
      flush();
      result.push(node as Flow);
    }
  }
  flush();
  return result;
}

/**
 * Converted content where only phrasing content can go (a heading, link or
 * emphasis): a block is reduced to its text
 */
function phrasing(children: RootContent[]): PhrasingContent[] {
  return mergeText(
    children.flatMap(convert).flatMap((node): PhrasingContent[] => {
      if (isPhrasing(node)) return [node];
      const space: PhrasingContent = { type: 'text', value: ' ' };
      if (node.type === 'paragraph' || node.type === 'heading') {
        return [space, ...node.children, space];
      }
      return [space, { type: 'text', value: toString(node) }, space];
    }),
  );
}

/**
 * Adjacent text joined into one node. Where whitespace meets whitespace, as
 * around a removed comment, one is kept.
 */
function mergeText(nodes: PhrasingContent[]): PhrasingContent[] {
  const result: PhrasingContent[] = [];
  for (const node of nodes) {
    const previous = result[result.length - 1];
    if (node.type === 'text' && previous?.type === 'text') {
      const value = /[ \t\r\n]$/.test(previous.value)
        ? trimStart(node.value)
        : node.value;
      result[result.length - 1] = {
        ...previous,
        value: previous.value + value,
      };
    } else {
      result.push(node);
    }
  }
  return result;
}

/**
 * Phrasing content as a paragraph, heading or cell holds it: no whitespace or
 * line breaks at either end, no whitespace around a line break, and no two
 * line breaks in a row
 */
function tidy(nodes: PhrasingContent[]): PhrasingContent[] {
  const result: PhrasingContent[] = [];
  for (const node of mergeText(nodes)) {
    const previous = result[result.length - 1];
    if (node.type === 'text') {
      const value =
        previous === undefined || previous.type === 'break'
          ? trimStart(node.value)
          : node.value;
      if (value) result.push({ ...node, value });
    } else if (node.type === 'break') {
      if (previous?.type === 'text') {
        const value = trimEnd(previous.value);
        if (value) {
          result[result.length - 1] = { ...previous, value };
        } else {
          result.pop();
        }
      }
      const before = result[result.length - 1];
      if (before !== undefined && before.type !== 'break') result.push(node);
    } else {
      result.push(node);
    }
  }

  let last = result[result.length - 1];
  while (
    last?.type === 'break' ||
    (last?.type === 'text' && !trimEnd(last.value))
  ) {
    result.pop();
    last = result[result.length - 1];
  }
  if (last?.type === 'text') {
    result[result.length - 1] = { ...last, value: trimEnd(last.value) };
  }
  return result;
}

/** The Markdown for one node of the MDX tree */
function convert(node: RootContent): RootContent[] {
  switch (node.type) {
    case 'mdxJsxFlowElement':
    case 'mdxJsxTextElement':
      return convertElement(node);
    case 'mdxjsEsm':
    case 'mdxFlowExpression':
    case 'mdxTextExpression':
    case 'html':
    case 'yaml':
      return [];
    case 'paragraph':
      return paragraphs(node.children.flatMap(convert));
    case 'heading':
      return [{ ...node, children: tidy(phrasing(node.children)) }];
    case 'blockquote':
    case 'footnoteDefinition':
    case 'listItem':
      return [{ ...node, children: flow(node.children) }];
    case 'list':
      return [
        {
          ...node,
          children: node.children.map((item) => ({
            ...item,
            children: flow(item.children),
          })),
        },
      ];
    case 'table':
      return [
        {
          ...node,
          children: node.children.map((row) => ({
            ...row,
            children: row.children.map((cell) => ({
              ...cell,
              children: tidy(phrasing(cell.children)),
            })),
          })),
        },
      ];
    case 'emphasis':
    case 'strong':
    case 'delete':
      return around(phrasing(node.children), (children) => ({
        ...node,
        children,
      }));
    case 'link':
      return around(phrasing(node.children), (children) => ({
        ...node,
        url: linkUrl(node.url),
        children,
      }));
    case 'linkReference':
      return [{ ...node, children: phrasing(node.children) }];
    case 'definition':
      return [{ ...node, url: linkUrl(node.url) }];
    case 'image':
      return [{ ...node, url: fileUrl(node.url) }];
    case 'text':
      // Without the indentation of the JSX the text was written in
      return [{ ...node, value: node.value.replace(/[ \t]*\n[ \t]*/g, '\n') }];
    default:
      return [node];
  }
}

/**
 * The Markdown for a component or raw HTML element. Elements without a
 * Markdown equivalent are unwrapped to their content.
 */
function convertElement(node: JsxElement): RootContent[] {
  const name = node.name ?? '';
  if (leftOut.has(name)) return [];

  switch (name) {
    case 'Callout':
      return callout(node);
    case 'Badges': {
      const names = structure(node.children)
        .filter(
          (child): child is JsxElement =>
            isJsx(child) && child.name === 'Badge',
        )
        .map(badgeText)
        .filter(Boolean);
      return names.length > 0
        ? [{ type: 'text', value: names.join(', ') }]
        : [];
    }
    case 'Badge': {
      const text = badgeText(node);
      return text ? [{ type: 'text', value: text }] : [];
    }
    case 'Annotation': {
      // As the page reads it out: the text, then its annotation in brackets
      const tooltip = attribute(node, 'tooltip')?.trim();
      const content = phrasing(node.children);
      return tooltip
        ? mergeText([...content, { type: 'text', value: ` (${tooltip})` }])
        : content;
    }
    case 'a': {
      const href = attribute(node, 'href')?.trim();
      const content = phrasing(node.children);
      return !href
        ? content
        : around(content, (children) => ({
            type: 'link',
            url: linkUrl(href),
            children,
          }));
    }
    case 'img': {
      const src = attribute(node, 'src')?.trim();
      return !src
        ? []
        : [
            {
              type: 'image',
              url: fileUrl(src),
              alt: attribute(node, 'alt') ?? '',
            },
          ];
    }
    case 'p':
    case 'figcaption':
      return flow(node.children);
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return [
        {
          type: 'heading',
          depth: Number(name.slice(1)) as Heading['depth'],
          children: tidy(phrasing(node.children)),
        },
      ];
    case 'strong':
    case 'b':
      return around(phrasing(node.children), (children) => ({
        type: 'strong',
        children,
      }));
    case 'em':
    case 'i':
      return around(phrasing(node.children), (children) => ({
        type: 'emphasis',
        children,
      }));
    case 'code':
      return inlineCode(phrasing(node.children));
    case 'br':
      // A `br` on a line of its own only spaces blocks out
      return node.type === 'mdxJsxTextElement' ? [{ type: 'break' }] : [];
    case 'hr':
      return [{ type: 'thematicBreak' }];
    case 'ul':
    case 'ol':
      return list(node, name === 'ol');
    case 'table':
      return table(node);
    default:
      return unwrap(node);
  }
}

/** The content of an element, as blocks for a block element */
function unwrap(node: JsxElement): RootContent[] {
  return node.type === 'mdxJsxFlowElement'
    ? flow(node.children)
    : node.children.flatMap(convert);
}

/**
 * The children of an element, where a paragraph holding only elements (as
 * MDX parses `<li>One</li>` on a line of its own) stands for those
 * elements. Whitespace and comments are left out.
 */
function structure(children: RootContent[]): RootContent[] {
  return children.flatMap((child): RootContent[] => {
    if (isBlank(child) || isExpression(child)) return [];
    if (
      child.type === 'paragraph' &&
      child.children.every(
        (inline) => isJsx(inline) || isBlank(inline) || isExpression(inline),
      )
    ) {
      return structure(child.children);
    }
    return [child];
  });
}

/**
 * The value of an attribute written as a string, or as an expression that
 * stands for a string: a string literal, or a template string whose
 * placeholders are names content may use, such as `${host}`
 */
function attribute(node: JsxElement, name: string): string | undefined {
  for (const attr of node.attributes) {
    if (attr.type !== 'mdxJsxAttribute' || attr.name !== name) continue;
    const { value } = attr;
    if (typeof value === 'string') return value;
    const result = contentValue(value?.data?.estree);
    return typeof result === 'string' ? result : undefined;
  }
  return undefined;
}

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The tutorials' own absolute URLs, over HTTP or HTTPS, with or without `www.` */
const tutorialsUrl = new RegExp(
  `^https?://(?:www\\.)?${escapeRegExp(new URL(site.origin).host)}${escapeRegExp(site.basePath)}(?=[/?#]|$)`,
  'i',
);

/**
 * A link's URL for a reader of the Markdown: a tutorial page's Markdown, or
 * any other root-relative URL as an absolute one. A link to the tutorials
 * written as an absolute URL is read as the path after the base path.
 */
function linkUrl(url: string): string {
  const prefix = tutorialsUrl.exec(url)?.[0];
  const path =
    prefix === undefined
      ? url
      : `/${url.slice(prefix.length).replace(/^\//, '')}`;
  const { href, internal } = resolveHref(path);
  return internal ? markdownUrl(href) : fileUrl(href);
}

/** A root-relative URL as an absolute one; other URLs as they are */
function fileUrl(url: string): string {
  return url.startsWith('/') && !url.startsWith('//') ? absoluteUrl(url) : url;
}

/**
 * Inline content wrapped in a node: strong, emphasis or a link. Whitespace at
 * the content's edges moves outside, where Markdown expects it. Without
 * content, the node is left out, as a reader of the page sees nothing of it.
 */
function around(
  children: PhrasingContent[],
  wrap: (content: PhrasingContent[]) => PhrasingContent,
): PhrasingContent[] {
  const first = children[0];
  const last = children[children.length - 1];
  const space: PhrasingContent = { type: 'text', value: ' ' };
  const before =
    first?.type === 'text' && /^[ \t\r\n]/.test(first.value) ? [space] : [];
  const after =
    last?.type === 'text' && /[ \t\r\n]$/.test(last.value) ? [space] : [];
  const content = tidy(children);
  if (content.length === 0) return mergeText([...before, ...after]);
  return [...before, wrap(content), ...after];
}

/**
 * A raw `code` element as inline code. Around other inline content (a link
 * written inside `code`), the code goes inside it instead.
 */
function inlineCode(children: PhrasingContent[]): PhrasingContent[] {
  if (
    children.every(
      (child) => child.type === 'text' || child.type === 'inlineCode',
    )
  ) {
    const value = toString(children).replace(/[ \t]*\r?\n[ \t]*/g, ' ');
    return value ? [{ type: 'inlineCode', value }] : [];
  }
  const codeLeaves = (node: PhrasingContent): PhrasingContent[] => {
    if (node.type === 'text') {
      return trimStart(node.value)
        ? [{ type: 'inlineCode', value: node.value }]
        : [node];
    }
    if ('children' in node) {
      return [
        {
          ...node,
          children: node.children.flatMap(codeLeaves),
        } as PhrasingContent,
      ];
    }
    return [node];
  };
  return children.flatMap(codeLeaves);
}

/**
 * A callout as a blockquote, its title as a bold first line. The title is
 * inline Markdown, as `Callout` renders it, and its links convert as links in
 * the text do. Its action is left out.
 */
function callout(node: JsxElement): RootContent[] {
  const title = attribute(node, 'title');
  const children = flow(node.children);
  const titleLine = title
    ? tidy(
        around(
          withoutStrong(phrasing(markdownParser.parse(title).children)),
          (content) => ({ type: 'strong', children: content }),
        ),
      )
    : [];
  if (titleLine.length > 0) {
    children.unshift({ type: 'paragraph', children: titleLine });
  }
  return children.length > 0 ? [{ type: 'blockquote', children }] : [];
}

/**
 * Inline content with its strong nodes replaced by their content, for a
 * place that is bold already
 */
function withoutStrong(nodes: PhrasingContent[]): PhrasingContent[] {
  return mergeText(
    nodes.flatMap((node): PhrasingContent[] => {
      if (node.type === 'strong') return withoutStrong(node.children);
      if ('children' in node) {
        return [
          {
            ...node,
            children: withoutStrong(node.children),
          } as PhrasingContent,
        ];
      }
      return [node];
    }),
  );
}

/**
 * Replaces each raw `pre` in a tree with its code block (see `preCode`), or
 * removes it when it is empty.
 *
 * @param column - The column the content of the enclosing block starts at
 */
function replacePre(
  node: Root | RootContent,
  source: string,
  column: number,
): void {
  if (!('children' in node)) return;
  const children: RootContent[] = [];
  for (const child of node.children as RootContent[]) {
    if (isJsx(child) && child.name === 'pre') {
      const code = preCode(source, child, column);
      if (code) children.push(code);
      continue;
    }
    replacePre(
      child,
      source,
      isInlineSource(child) ? column : (child.position?.start.column ?? column),
    );
    children.push(child);
  }
  (node as { children: RootContent[] }).children = children;
}

/**
 * A raw `pre` as a code block of the text written in it, or null when it has
 * none. MDX reads the inside of an element as Markdown, which loses line
 * breaks and indentation, so the text is taken from the source: line breaks,
 * indentation and Markdown syntax stay as written, and character references
 * are decoded. A `code` element as its only content gives the text, and a
 * `language-…` class on it the language. The indentation of the enclosing
 * block, as content nested in a component or list has, is removed from each
 * line after the first; so are the line break after the opening tag and a
 * last line holding only the closing tag, as HTML leaves them out.
 *
 * @param column - The column the content of the enclosing block starts at
 */
function preCode(
  source: string,
  node: JsxElement,
  column: number,
): Code | null {
  const [only, ...others] = structure(node.children);
  const code =
    only && others.length === 0 && isJsx(only) && only.name === 'code'
      ? only
      : undefined;
  const indent =
    (node.type === 'mdxJsxFlowElement'
      ? (node.position?.start.column ?? column)
      : column) - 1;
  const value = parseEntities(
    innerSource(source, code ?? node)
      .split('\n')
      .map((line, index) =>
        index === 0
          ? line
          : line.replace(/^[ \t]+/, (space) => space.slice(indent)),
      )
      .join('\n')
      .replace(/^\r?\n/, '')
      .replace(/\r?\n[ \t]*$/, ''),
  );
  if (!value.trim()) return null;
  const className =
    (code && (attribute(code, 'className') ?? attribute(code, 'class'))) ?? '';
  const lang =
    className
      .split(/\s+/)
      .find((name) => name.startsWith('language-'))
      ?.slice('language-'.length) ?? null;
  return { type: 'code', lang, meta: null, value };
}

/** The source between an element's opening and closing tags */
function innerSource(source: string, node: JsxElement): string {
  const { start, end } = node.position ?? {};
  if (start?.offset === undefined || end?.offset === undefined) {
    return toString(node);
  }
  const lastAttribute = node.attributes[node.attributes.length - 1];
  const tagEnd = source.indexOf(
    '>',
    lastAttribute?.position?.end.offset ?? start.offset,
  );
  if (tagEnd === -1 || source[tagEnd - 1] === '/') return '';
  const closingTag = source.lastIndexOf('</', end.offset - 1);
  return closingTag > tagEnd ? source.slice(tagEnd + 1, closingTag) : '';
}

/** The text of a badge, without its icon */
function badgeText(node: JsxElement): string {
  return toString(flow(node.children), { includeImageAlt: false })
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A raw `ul` or `ol` as a list. Content outside its `li` elements becomes an
 * item of its own.
 */
function list(node: JsxElement, ordered: boolean): RootContent[] {
  const items = structure(node.children).flatMap((child): ListItem[] => {
    const content =
      isJsx(child) && child.name === 'li'
        ? flow(child.children)
        : flow([child]);
    return content.length > 0
      ? [{ type: 'listItem', spread: false, children: content }]
      : [];
  });
  return items.length > 0
    ? [{ type: 'list', ordered, spread: false, children: items }]
    : [];
}

interface TableShape {
  captions: JsxElement[];
  /** The cells of each row */
  rows: JsxElement[][];
}

/** The captions and rows of a raw table, or null for a table of other elements */
function tableShape(node: JsxElement): TableShape | null {
  const shape: TableShape = { captions: [], rows: [] };
  const read = (children: RootContent[]): boolean =>
    structure(children).every((child) => {
      if (!isJsx(child)) return false;
      switch (child.name) {
        case 'thead':
        case 'tbody':
        case 'tfoot':
          return read(child.children);
        case 'tr': {
          const cells = structure(child.children);
          if (
            !cells.every(
              (cell) =>
                isJsx(cell) && (cell.name === 'td' || cell.name === 'th'),
            )
          ) {
            return false;
          }
          shape.rows.push(cells as JsxElement[]);
          return true;
        }
        case 'caption':
          shape.captions.push(child);
          return true;
        case 'colgroup':
        case 'col':
          return true;
        default:
          return false;
      }
    });
  return read(node.children) ? shape : null;
}

/** Whether a cell spans several columns or rows */
const spans = (cell: JsxElement): boolean =>
  cell.attributes.some(
    (attr) =>
      attr.type === 'mdxJsxAttribute' &&
      /^(?:col|row)span$/i.test(attr.name) &&
      (typeof attr.value === 'string'
        ? attr.value
        : attr.value?.value
      )?.trim() !== '1',
  );

/**
 * A raw table as a GFM table, its first row the header. A table that has no
 * GFM equivalent (merged cells, blocks in cells) is unwrapped to its text,
 * one paragraph per row with its cells separated by a dash; blocks in cells
 * stay blocks.
 */
function table(node: JsxElement): RootContent[] {
  const shape = tableShape(node);
  if (!shape) return unwrap(node);

  const captions = shape.captions.flatMap((caption) => flow(caption.children));
  const rows = shape.rows.map((cells) =>
    cells.map((cell) => ({ cell, content: flow(cell.children) })),
  );
  const isGfm =
    rows.length > 0 &&
    rows.every((row) =>
      row.every(
        ({ cell, content }) =>
          !spans(cell) &&
          (content.length === 0 ||
            (content.length === 1 && content[0].type === 'paragraph')),
      ),
    );

  if (isGfm) {
    const tableRows = rows.map(
      (row): TableRow => ({
        type: 'tableRow',
        children: row.map(({ content }) => ({
          type: 'tableCell',
          children: content[0]?.type === 'paragraph' ? content[0].children : [],
        })),
      }),
    );
    return [...captions, { type: 'table', children: tableRows }];
  }

  return [
    ...captions,
    ...rows.flatMap((row) => {
      const blocks: Flow[] = [];
      let line: PhrasingContent[] = [];
      const flush = () => {
        if (line.length > 0) {
          blocks.push({ type: 'paragraph', children: mergeText(line) });
        }
        line = [];
      };
      for (const { content } of row) {
        const [first] = content;
        if (content.length === 1 && first.type === 'paragraph') {
          if (line.length > 0) line.push({ type: 'text', value: ' — ' });
          line.push(...first.children);
        } else {
          flush();
          blocks.push(...content);
        }
      }
      flush();
      return blocks;
    }),
  ];
}
