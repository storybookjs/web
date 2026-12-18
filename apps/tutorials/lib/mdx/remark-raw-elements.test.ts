import type { Root, RootContent } from 'mdast';
import { expect, test } from 'vitest';
import { type ExplicitJsxData, remarkRawElements } from './remark-raw-elements';
import type { MdxJsxFlowElement } from './remark-snippet-groups';

type JsxChild = MdxJsxFlowElement['children'][number];

/** Data as MDX sets it on an element written as JSX */
const explicitJsx = () =>
  ({ _mdxExplicitJsx: true }) as ExplicitJsxData as MdxJsxFlowElement['data'];

/** A JSX element written in MDX, marked as MDX marks explicit JSX */
const jsx = (name: string, children: JsxChild[] = []): MdxJsxFlowElement => ({
  type: 'mdxJsxFlowElement',
  name,
  attributes: [],
  children,
  data: explicitJsx(),
});

const run = (...children: RootContent[]) => {
  const tree: Root = { type: 'root', children };
  remarkRawElements()(tree);
  return tree.children;
};

/** Whether MDX keeps a JSX element as a plain tag instead of using the component map */
const isExplicit = (node: unknown) =>
  Boolean(
    ((node as MdxJsxFlowElement).data as ExplicitJsxData | undefined)
      ?._mdxExplicitJsx,
  );

test('elements with a Markdown equivalent resolve to the component map', () => {
  const names = [
    'a',
    'p',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'ul',
    'ol',
    'li',
    'code',
    'hr',
    'table',
    'tr',
    'td',
    'th',
  ];
  const nodes = run(...names.map((name) => jsx(name)));
  expect(nodes.filter(isExplicit)).toEqual([]);
});

test('other elements stay plain tags', () => {
  const names = [
    'img',
    'video',
    'source',
    'figure',
    'figcaption',
    'pre',
    'div',
    'span',
    'b',
    'strong',
    'em',
    'i',
    'br',
    'iframe',
    'details',
    'summary',
    'h6',
    'blockquote',
  ];
  const nodes = run(...names.map((name) => jsx(name)));
  expect(
    nodes.filter(isExplicit).map((node) => (node as MdxJsxFlowElement).name),
  ).toEqual(names);
});

test('nested elements are handled at any depth', () => {
  const [div] = run(
    jsx('div', [jsx('ul', [jsx('li', [jsx('a'), jsx('img')])])]),
  );
  const [ul] = (div as MdxJsxFlowElement).children;
  const [li] = (ul as MdxJsxFlowElement).children;
  const [a, img] = (li as MdxJsxFlowElement).children;
  expect([div, ul, li, a, img].map(isExplicit)).toEqual([
    true,
    false,
    false,
    false,
    true,
  ]);
});

test('code inside a raw pre stays a plain tag, at any depth', () => {
  const [pre, code] = run(
    jsx('pre', [
      jsx('code'),
      { type: 'paragraph', children: [] },
      jsx('span', [jsx('code')]),
    ]),
    jsx('code'),
  );
  const [direct, , span] = (pre as MdxJsxFlowElement).children;
  const [nested] = (span as MdxJsxFlowElement).children;
  expect([pre, direct, nested].map(isExplicit)).toEqual([true, true, true]);
  expect(isExplicit(code)).toBe(false);
});

test('elements in a raw pre other than code still resolve', () => {
  const [pre] = run(jsx('pre', [jsx('a')]));
  const [a] = (pre as MdxJsxFlowElement).children;
  expect(isExplicit(a)).toBe(false);
});

test('text-level elements are handled too', () => {
  const [paragraph] = run({
    type: 'paragraph',
    children: [
      {
        type: 'mdxJsxTextElement',
        name: 'code',
        attributes: [],
        children: [],
        data: explicitJsx(),
      },
    ],
  });
  expect(isExplicit((paragraph as { children: unknown[] }).children[0])).toBe(
    false,
  );
});

test('components and Markdown nodes are left alone', () => {
  const callout = jsx('Callout');
  const link: RootContent = { type: 'link', url: '/a', children: [] };
  const [component, paragraph] = run(callout, {
    type: 'paragraph',
    children: [link],
  });
  expect(isExplicit(component)).toBe(true);
  expect(paragraph).toEqual({ type: 'paragraph', children: [link] });
});
