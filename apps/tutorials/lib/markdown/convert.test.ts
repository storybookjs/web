import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import type { Root, RootContent } from 'mdast';
import { toString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
import { expect, test } from 'vitest';
import { host } from '../../constants';
import { mdxToMarkdown } from './convert';

const contentRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../content',
);

/** Every content file, relative to the content root, with its MDX body */
const contentFiles = fs
  .readdirSync(contentRoot, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => ({
    file,
    body: matter(fs.readFileSync(path.join(contentRoot, file), 'utf8')).content,
  }));

/** Lines joined into one MDX or Markdown document */
const lines = (...text: string[]): string => text.join('\n');

/** The tree a Markdown reader sees: CommonMark with GFM, no MDX */
const parseMarkdown = (markdown: string): Root =>
  unified().use(remarkParse).use(remarkGfm).parse(markdown);

/** The tree of an MDX body, as the site parses it */
const parseMdx = (source: string): Root =>
  unified().use(remarkParse).use(remarkMdx).use(remarkGfm).parse(source);

type Attention = Record<'emphasis' | 'strong', number>;

/** Content the Markdown leaves out, or keeps only as plain text */
const withoutAttention = new Set([
  'Video',
  'NewsletterForm',
  'Todo',
  'iframe',
  'video',
  'Badges',
  'Badge',
]);

/**
 * The emphasis and strong a reader of a page sees: in Markdown, raw `em`,
 * `i`, `strong` and `b` elements and callout titles
 */
function attentionInMdx(tree: Root): Attention {
  const counts: Attention = { emphasis: 0, strong: 0 };
  visit(tree, (node: Root | RootContent) => {
    if (node.type === 'emphasis' || node.type === 'strong') {
      counts[node.type]++;
    }
    if (
      node.type !== 'mdxJsxFlowElement' &&
      node.type !== 'mdxJsxTextElement'
    ) {
      return;
    }
    const name = node.name ?? '';
    if (withoutAttention.has(name)) return SKIP;
    if (name === 'em' || name === 'i') counts.emphasis++;
    if (name === 'strong' || name === 'b') counts.strong++;
    if (
      name === 'Callout' &&
      node.attributes.some(
        (attribute) =>
          attribute.type === 'mdxJsxAttribute' && attribute.name === 'title',
      )
    ) {
      counts.strong++;
    }
  });
  return counts;
}

/** The emphasis and strong a Markdown reader sees */
function attentionInMarkdown(markdown: string): Attention {
  const counts: Attention = { emphasis: 0, strong: 0 };
  visit(parseMarkdown(markdown), (node) => {
    if (node.type === 'emphasis' || node.type === 'strong') {
      counts[node.type]++;
    }
  });
  return counts;
}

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

test('callout titles are inline Markdown inside the bold first line', () => {
  const source = lines(
    '<Callout variant="warning" title="**Breaking change**">A</Callout>',
    '',
    '<Callout title="Use *this* with `code`, __strong__ inside">B</Callout>',
    '',
    '<Callout title="See [the next chapter](/a/react/en/two/#start) or [a file](/a/file.zip)">C</Callout>',
    '',
    '<Callout title="Pass {args} &amp; [more]">D</Callout>',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '> **Breaking change**',
      '>',
      '> A',
      '',
      '> **Use *this* with `code`, strong inside**',
      '>',
      '> B',
      '',
      '> **See [the next chapter](https://storybook.js.org/tutorials/a/react/en/two.md#start) or [a file](https://storybook.js.org/tutorials/a/file.zip)**',
      '>',
      '> C',
      '',
      '> **Pass {args} & \\[more]**',
      '>',
      '> D',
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

test('annotations become their text with the annotation in brackets', () => {
  const source = lines(
    'Storybook is <Annotation tooltip="p < 0.001">23.1%</Annotation> faster.',
    '',
    'A bare <Annotation>term</Annotation> stays text.',
  );
  expect(mdxToMarkdown(source)).toBe(
    lines(
      'Storybook is 23.1% (p < 0.001) faster.',
      '',
      'A bare term stays text.',
      '',
    ),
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
      'A **bold**, **bold** and *italic* or *italic* word, `code` and [a link](https://example.com).',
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

test('a raw pre becomes a code block that keeps its text exactly', () => {
  const source = lines(
    '<pre><code className="language-js">const a = 1;',
    'if (a) &#123;',
    '  b(&quot;*x*&quot;);',
    '    c &lt; d;',
    '&#125;</code></pre>',
    '',
    '<Callout>',
    '  <pre>',
    '  plain text',
    '    indented *not emphasis* &amp; [not a link](x)',
    '',
    '  after a blank line',
    '  </pre>',
    '</Callout>',
    '',
    'Text <pre>one',
    '  two</pre> after.',
    '',
    '<pre class="x">',
    '  <code class="lang language-sh">npm run storybook</code>',
    '</pre>',
    '',
    '<pre></pre>',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '```js',
      'const a = 1;',
      'if (a) {',
      '  b("*x*");',
      '    c < d;',
      '}',
      '```',
      '',
      '> ```',
      '> plain text',
      '>   indented *not emphasis* & [not a link](x)',
      '>',
      '> after a blank line',
      '> ```',
      '',
      'Text',
      '',
      '```',
      'one',
      '  two',
      '```',
      '',
      'after.',
      '',
      '```sh',
      'npm run storybook',
      '```',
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

test('links to tutorial pages written as absolute URLs point at their Markdown', () => {
  const source = lines(
    '[A guide](https://storybook.js.org/tutorials/visual-testing-handbook/), [no slash](https://storybook.js.org/tutorials/visual-testing-handbook), [www](https://www.storybook.js.org/tutorials/a/react/en/one/#h) and [http](http://storybook.js.org/tutorials/a/?ref=x).',
    '',
    '[The index](https://storybook.js.org/tutorials), [with a slash](https://storybook.js.org/tutorials/) and <a href="https://storybook.js.org/tutorials/ui-testing-handbook/">a raw link</a>.',
    '',
    '[A file](https://storybook.js.org/tutorials/a/file.zip), [the docs](https://storybook.js.org/docs/) and [another path](https://storybook.js.org/tutorialsx/).',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '[A guide](https://storybook.js.org/tutorials/visual-testing-handbook.md), [no slash](https://storybook.js.org/tutorials/visual-testing-handbook.md), [www](https://storybook.js.org/tutorials/a/react/en/one.md#h) and [http](https://storybook.js.org/tutorials/a.md?ref=x).',
      '',
      '[The index](https://storybook.js.org/tutorials/llms.txt), [with a slash](https://storybook.js.org/tutorials/llms.txt) and [a raw link](https://storybook.js.org/tutorials/ui-testing-handbook.md).',
      '',
      '[A file](https://storybook.js.org/tutorials/a/file.zip), [the docs](https://storybook.js.org/docs/) and [another path](https://storybook.js.org/tutorialsx/).',
      '',
    ),
  );
});

test('raw link and image URLs are trimmed, and an empty href keeps only the text', () => {
  const source = lines(
    '<a href=" https://example.com/x ">Padded</a>, <a href="">empty</a> and <a href="  ">blank</a>.',
    '',
    '<img src=" /a/raw.png " alt="Raw" />',
    '',
    '<img src="" alt="Nothing" />',
  );

  expect(mdxToMarkdown(source)).toBe(
    lines(
      '[Padded](https://example.com/x), empty and blank.',
      '',
      '![Raw](https://storybook.js.org/tutorials/a/raw.png)',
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

test('attributes that use a value by name convert with it filled in', () => {
  /* eslint-disable no-template-curly-in-string -- MDX as written */
  const source = lines(
    '<img src={`${host}/a.png`} alt={`Logo of ${host}`} />',
    '',
    '<img src={`${unknown}/b.png`} alt="Left out" />',
  );
  /* eslint-enable no-template-curly-in-string -- End of the MDX above */

  expect(mdxToMarkdown(source)).toBe(
    lines(`![Logo of ${host}](${host}/a.png)`, ''),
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

test('emphasis and strong inside a word stay emphasis and strong', () => {
  const source = lines(
    'パラメータを*いじって*コンポーネント',
    '',
    'パラメータを**いじって**コンポーネント',
    '',
    'パラメータを<em>いじって</em>コンポーネント',
  );

  const tree = parseMarkdown(mdxToMarkdown(source));
  const found: string[] = [];
  visit(tree, (node) => {
    if (node.type === 'emphasis' || node.type === 'strong') {
      found.push(`${node.type}: ${toString(node)}`);
    }
  });

  expect(found).toEqual([
    'emphasis: いじって',
    'strong: いじって',
    'emphasis: いじって',
  ]);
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
  const problems = contentFiles.flatMap(({ file, body }) => {
    let markdown: string;
    try {
      markdown = mdxToMarkdown(body);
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

  expect(contentFiles).toHaveLength(324);
  expect(problems).toEqual([]);
}, 60_000);

test('every content file keeps its emphasis and strong', () => {
  let total = 0;
  const problems = contentFiles.flatMap(({ file, body }) => {
    const expected = attentionInMdx(parseMdx(body));
    const actual = attentionInMarkdown(mdxToMarkdown(body));
    total += expected.emphasis + expected.strong;
    return actual.emphasis === expected.emphasis &&
      actual.strong === expected.strong
      ? []
      : [
          `${file}: ${JSON.stringify(expected)} became ${JSON.stringify(actual)}`,
        ];
  });

  expect(total).toBeGreaterThan(0);
  expect(problems).toEqual([]);
}, 60_000);
