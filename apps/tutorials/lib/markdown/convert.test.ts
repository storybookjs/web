import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import type { Root } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { expect, test } from 'vitest';
import { mdxToMarkdown } from './convert';

const contentRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../content',
);

/** Lines joined into one MDX or Markdown document */
const lines = (...text: string[]): string => text.join('\n');

/** The tree a Markdown reader sees: CommonMark with GFM, no MDX */
const parseMarkdown = (markdown: string): Root =>
  unified().use(remarkParse).use(remarkGfm).parse(markdown);

/**
 * The Markdown outside code: fenced code blocks (also inside blockquotes and
 * lists), inline code spans and backslash escapes are removed
 */
function prose(markdown: string): string {
  const kept: string[] = [];
  let fence: string | null = null;
  for (const line of markdown.split('\n')) {
    const start = /^(?:\s*>)*\s*(?:`{3,}|~{3,})/.exec(line)?.[0];
    const marker = start && /(?:`+|~+)$/.exec(start)?.[0];
    if (fence) {
      // A closing fence is at least as long as the opening one, with no info
      const info = line.slice(start?.length ?? 0).trim();
      if (marker?.startsWith(fence) && !info) fence = null;
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }
    kept.push(line);
  }
  return kept
    .join('\n')
    .replace(/``.*?``|`[^`\n]*`/g, '')
    .replace(/\\./g, '');
}

test('fences keep their info string', () => {
  const source = lines(
    '```sh packageManager="pnpm"',
    'pnpm add -D storybook',
    '```',
    '',
    '```js title="src/A.js"',
    'export const a = 1;',
    '```',
    '',
    '```',
    'plain',
    '```',
  );

  expect(mdxToMarkdown(source)).toBe(`${source}\n`);
});

test('callouts become blockquotes with a bold title', () => {
  const source = lines(
    '<Callout title="Heads up" variant="info" icon="info">',
    '',
    'Use **this** with `code`, [a link](https://example.com):',
    '',
    '- one',
    '- two',
    '',
    '```js',
    'const a = 1;',
    '```',
    '',
    '</Callout>',
    '',
    '<Callout>An inline callout</Callout>',
    '',
    '<Callout>',
    '  <strong>A raw title</strong>',
    '  <br/>',
    '  Text with a <a href="https://example.com">link</a>.',
    '</Callout>',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '> **Heads up**',
      '>',
      '> Use **this** with `code`, [a link](https://example.com):',
      '>',
      '> - one',
      '> - two',
      '>',
      '> ```js',
      '> const a = 1;',
      '> ```',
      '',
      '> An inline callout',
      '',
      '> **A raw title**',
      '>',
      '> Text with a [link](https://example.com).',
      '',
    ),
  );
});

test('callout actions are left out', () => {
  const source = lines(
    "<Callout variant=\"prompt\" action={{ label: 'Copy prompt', copy: 'Secret copy text' }}>Too busy? Pass this on.</Callout>",
    '',
    '<Callout variant="prompt">Run `storybook skills setup`.</Callout>',
    '',
    "<Callout action={{ label: 'Read more', href: '/a/react/en/one' }}>See more.</Callout>",
  );

  const markdown = mdxToMarkdown(source);

  expect(markdown).toBe(
    lines(
      '> Too busy? Pass this on.',
      '',
      '> Run `storybook skills setup`.',
      '',
      '> See more.',
      '',
    ),
  );
  expect(markdown).not.toContain('Copy prompt');
  expect(markdown).not.toContain('Secret copy text');
  expect(markdown).not.toContain('Read more');
});

test('badges become one comma-separated line', () => {
  const source = lines(
    '<Badges>',
    '  <Badge>',
    '    <img src="/frameworks/logo-react.svg" /> React (or your own framework)',
    '  </Badge>',
    '  <Badge>',
    '    <img src="/icon-storybook.png" /> Storybook',
    '  </Badge>',
    '  <Badge>',
    '    <img src="/icon-chroma.svg" /> Chromatic',
    '  </Badge>',
    '</Badges>',
  );

  expect(mdxToMarkdown(source)).toBe(
    'React (or your own framework), Storybook, Chromatic\n',
  );
});

test('raw html with markdown equivalents converts', () => {
  const source = lines(
    '<p>A <strong>bold</strong>,<b> bold </b>and <em>italic</em> or <i>italic</i> word, <code>code</code> and <a href="https://example.com">a link</a>.</p>',
    '',
    '<h3>A raw heading</h3>',
    '',
    '<img src="/a/image.png" alt="An image" />',
    '',
    '<ul>',
    '  <li>One</li>',
    '  <li>Two</li>',
    '</ul>',
    '',
    '<ol>',
    '  <li>First</li>',
    '</ol>',
    '',
    '<p>Line one<br/>line two</p>',
    '',
    '<hr/>',
    '',
    '<table>',
    '  <thead>',
    '    <tr>',
    '      <th>Name</th>',
    '      <th>Value</th>',
    '    </tr>',
    '  </thead>',
    '  <tbody>',
    '    <tr>',
    '      <td>a</td>',
    '      <td><code>1</code></td>',
    '    </tr>',
    '  </tbody>',
    '</table>',
    '',
    '<pre><code>npm run storybook</code></pre>',
    '',
    'Add the <code><a href="https://example.com/flag">--quiet</a></code> flag.',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      'A **bold**, **bold** and _italic_ or _italic_ word, `code` and [a link](https://example.com).',
      '',
      '### A raw heading',
      '',
      '![An image](https://storybook.js.org/tutorials/a/image.png)',
      '',
      '- One',
      '- Two',
      '',
      '1. First',
      '',
      'Line one\\',
      'line two',
      '',
      '---',
      '',
      '| Name | Value |',
      '| ---- | ----- |',
      '| a    | `1`   |',
      '',
      '```',
      'npm run storybook',
      '```',
      '',
      'Add the [`--quiet`](https://example.com/flag) flag.',
      '',
    ),
  );
});

test('a raw table with merged cells or block content is unwrapped row by row', () => {
  const source = lines(
    '<table>',
    '  <tr>',
    '    <th>Name</th>',
    '    <th>Value</th>',
    '  </tr>',
    '  <tr>',
    '    <td colspan="2">Both</td>',
    '  </tr>',
    '  <tr>',
    '    <td>Code</td>',
    '    <td>',
    '',
    '```js',
    'const a = 1;',
    '```',
    '',
    '    </td>',
    '  </tr>',
    '</table>',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      'Name — Value',
      '',
      'Both',
      '',
      'Code',
      '',
      '```js',
      'const a = 1;',
      '```',
      '',
    ),
  );
});

test('wrappers unwrap and figcaptions become paragraphs', () => {
  const source = lines(
    '<div dir="ltr">',
    '',
    '```shell',
    'git push -u origin main',
    '```',
    '',
    '</div>',
    '',
    '<figure style={{ maxWidth: 400 }}>',
    '  <img src="/a/figure.png" alt="A figure" />',
    '  <figcaption>The <code>docs-show</code> caption</figcaption>',
    '</figure>',
    '',
    '<details>',
    '  <summary>Click to expand</summary>',
    '',
    'Hidden **content**.',
    '',
    '</details>',
    '',
    'Some <span>wrapped</span> text.',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '```shell',
      'git push -u origin main',
      '```',
      '',
      '![A figure](https://storybook.js.org/tutorials/a/figure.png)',
      '',
      'The `docs-show` caption',
      '',
      'Click to expand',
      '',
      'Hidden **content**.',
      '',
      'Some wrapped text.',
      '',
    ),
  );
});

test('video, newsletter, todo, iframe and comments are left out', () => {
  const source = lines(
    '{/* A comment */}',
    '',
    'Before.',
    '',
    '<Video src="/a/video.mp4" width={480} />',
    '',
    '<NewsletterForm />',
    '',
    '<Todo>A draft note.</Todo>',
    '',
    '<Todo>',
    '',
    'Another draft note.',
    '',
    '</Todo>',
    '',
    '<iframe src="https://example.com/embed" width="560" height="315" />',
    '',
    'Text {/* an inline comment */} after.',
  );

  expect(mdxToMarkdown(source)).toBe(lines('Before.', '', 'Text after.', ''));
});

test('links to tutorial pages point at their Markdown', () => {
  const source = lines(
    '[A chapter](/a/react/en/one#h), [a guide](/a/), [the index](/) and <a href="/a/react/en/two/?ref=x">a raw link</a>.',
    '',
    '[Elsewhere](https://example.com/x?a=1&b=2), [a hash](#top), [a relative link](two) and <a href="https://example.com/y"> padded </a> text.',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '[A chapter](https://storybook.js.org/tutorials/a/react/en/one.md#h), [a guide](https://storybook.js.org/tutorials/a.md), [the index](https://storybook.js.org/tutorials/llms.txt) and [a raw link](https://storybook.js.org/tutorials/a/react/en/two.md?ref=x).',
      '',
      '[Elsewhere](https://example.com/x?a=1&b=2), [a hash](#top), [a relative link](two) and [padded](https://example.com/y) text.',
      '',
    ),
  );
});

test('images and files are absolute', () => {
  const source = lines(
    '![Alt](/a/image.png)',
    '',
    '<img style={{ maxWidth: \'400px\' }} src="/a/raw.png" alt="Raw" height="200" />',
    '',
    '<img src="/a/no-alt.gif" />',
    '',
    '![External](https://example.com/e.png)',
    '',
    '[Download](/a/file.zip)',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '![Alt](https://storybook.js.org/tutorials/a/image.png)',
      '',
      '![Raw](https://storybook.js.org/tutorials/a/raw.png)',
      '',
      '![](https://storybook.js.org/tutorials/a/no-alt.gif)',
      '',
      '![External](https://example.com/e.png)',
      '',
      '[Download](https://storybook.js.org/tutorials/a/file.zip)',
      '',
    ),
  );
});

test('headings shift by headingOffset and cap at 6', () => {
  const source = lines(
    '# One',
    '',
    '## Two',
    '',
    '#### Four',
    '',
    '<h5>Five</h5>',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines('# One', '', '## Two', '', '#### Four', '', '##### Five', ''),
  );
  expect(mdxToMarkdown(source, { headingOffset: 2 })).toBe(
    lines('### One', '', '#### Two', '', '###### Four', '', '###### Five', ''),
  );
});

test('markdown characters in text stay escaped', () => {
  const source = lines(
    'Literal \\`ticks\\`, snake\\_case, \\*stars\\*, \\{braces\\}, \\&amp; and \\<Button />.',
    '',
    'Pick a | b',
    '\\- | -',
  );

  const markdown = mdxToMarkdown(source);
  const tree = parseMarkdown(markdown);
  const types = new Set<string>();
  visit(tree, (node) => {
    types.add(node.type);
  });

  expect([...types].sort()).toEqual(['paragraph', 'root', 'text']);
  expect(
    tree.children.map((paragraph) =>
      'children' in paragraph
        ? paragraph.children.map((text) => ('value' in text ? text.value : ''))
        : [],
    ),
  ).toEqual([
    ['Literal `ticks`, snake_case, *stars*, {braces}, &amp; and <Button />.'],
    ['Pick a | b\n- | -'],
  ]);
});

test('no JSX remains outside code', () => {
  const source = lines(
    'import { Thing } from "./thing";',
    '',
    'export const meta = { a: 1 };',
    '',
    '{/* A comment */}',
    '',
    '<Badges>',
    '  <Badge>',
    '    <img src="/icon-storybook.png" /> Storybook',
    '  </Badge>',
    '</Badges>',
    '',
    '<Callout title="Title" variant="prompt" action={{ label: "Go", href: "/a/" }}>',
    '',
    'Callout with <Thing>an unknown component</Thing> and <Video src="/a.mp4" />.',
    '',
    '```jsx',
    '<Button primary />',
    '```',
    '',
    '</Callout>',
    '',
    '<Video src="/a/video.mp4" controls />',
    '',
    '<NewsletterForm />',
    '',
    '<Todo>Draft</Todo>',
    '',
    '<div dir="ltr"><span>Mixed <b>raw</b> elements</span></div>',
    '',
    '<>A fragment</>',
  );

  const markdown = mdxToMarkdown(source);

  expect(prose(markdown)).not.toMatch(/<[A-Za-z]/);
  expect(prose(markdown)).not.toContain('{/*');
  // JSX in code is kept as written
  expect(markdown).toContain('> ```jsx\n> <Button primary />\n> ```');
  expect(markdown).toBe(
    lines(
      'Storybook',
      '',
      '> **Title**',
      '>',
      '> Callout with an unknown component and .',
      '>',
      '> ```jsx',
      '> <Button primary />',
      '> ```',
      '',
      'Mixed **raw** elements',
      '',
      'A fragment',
      '',
    ),
  );
});

test('every content file converts, with no JSX left outside code', () => {
  const files = fs
    .readdirSync(contentRoot, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.mdx'));
  const problems = files.flatMap((file) => {
    const { content } = matter(
      fs.readFileSync(path.join(contentRoot, file), 'utf8'),
    );
    let markdown: string;
    try {
      markdown = mdxToMarkdown(content);
    } catch (error) {
      return [`${file}: ${String(error)}`];
    }
    const text = prose(markdown);
    return [/<[A-Z]/, /\{\/\*/, /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?\/?>/].flatMap(
      (pattern) => {
        const match = pattern.exec(text);
        return match ? [`${file}: ${match[0]}`] : [];
      },
    );
  });

  expect(files).toHaveLength(323);
  expect(problems).toEqual([]);
}, 60_000);
