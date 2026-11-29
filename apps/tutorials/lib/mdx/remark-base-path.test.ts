import type { Image, Root, RootContent } from 'mdast';
import { expect, test } from 'vitest';
import { remarkBasePath } from './remark-base-path';
import type { MdxJsxFlowElement } from './remark-snippet-groups';

type JsxChild = MdxJsxFlowElement['children'][number];

const jsx = (
  name: string,
  attributes: Record<string, string>,
  children: JsxChild[] = [],
): MdxJsxFlowElement => ({
  type: 'mdxJsxFlowElement',
  name,
  attributes: Object.entries(attributes).map(([key, value]) => ({
    type: 'mdxJsxAttribute',
    name: key,
    value,
  })),
  children,
});

const run = (...children: RootContent[]) => {
  const tree: Root = { type: 'root', children };
  remarkBasePath()(tree);
  return tree.children;
};

/** The string value of `name` on a JSX element */
const attribute = (node: unknown, name: string) =>
  (node as MdxJsxFlowElement).attributes.find(
    (attr) => attr.type === 'mdxJsxAttribute' && attr.name === name,
  )?.value;

test('serves a raw img under the base path', () => {
  const [img] = run(jsx('img', { src: '/a/b.png', alt: 'B' }));
  expect(attribute(img, 'src')).toBe('/tutorials/a/b.png');
  expect(attribute(img, 'alt')).toBe('B');
});

test('a raw link to a page gets the base path and its trailing slash', () => {
  const [link] = run(jsx('a', { href: '/guide/react/en/chapter#x' }));
  expect(attribute(link, 'href')).toBe('/tutorials/guide/react/en/chapter/#x');
});

test('a raw link to a file gets the base path', () => {
  const [link] = run(jsx('a', { href: '/guide/cover.png' }));
  expect(attribute(link, 'href')).toBe('/tutorials/guide/cover.png');
});

test('external links, hashes and prefixed paths are unchanged', () => {
  const [external, hash, img] = run(
    jsx('a', { href: 'https://example.com' }),
    jsx('a', { href: '#top' }),
    jsx('img', { src: '/tutorials/a.png' }),
  );
  expect(attribute(external, 'href')).toBe('https://example.com');
  expect(attribute(hash, 'href')).toBe('#top');
  expect(attribute(img, 'src')).toBe('/tutorials/a.png');
});

test('a raw video and its source are both served under the base path', () => {
  const [video] = run(
    jsx('video', { poster: '/p.png' }, [jsx('source', { src: '/v.mp4' })]),
  );
  expect(attribute(video, 'poster')).toBe('/tutorials/p.png');
  const [source] = (video as MdxJsxFlowElement).children;
  expect(attribute(source, 'src')).toBe('/tutorials/v.mp4');
});

test('text-level raw elements are handled too', () => {
  const [paragraph] = run({
    type: 'paragraph',
    children: [
      {
        type: 'mdxJsxTextElement',
        name: 'img',
        attributes: [{ type: 'mdxJsxAttribute', name: 'src', value: '/i.svg' }],
        children: [],
      },
    ],
  });
  expect(
    attribute((paragraph as { children: unknown[] }).children[0], 'src'),
  ).toBe('/tutorials/i.svg');
});

test('expression attributes are left alone', () => {
  const expression = {
    type: 'mdxJsxAttributeValueExpression' as const,
    value: 'url',
  };
  const img = jsx('img', {});
  img.attributes.push({
    type: 'mdxJsxAttribute',
    name: 'src',
    value: expression,
  });
  run(img);
  expect(attribute(img, 'src')).toBe(expression);
});

test('Markdown images and components are left to their overrides', () => {
  const image: Image = { type: 'image', url: '/a.png', alt: 'x' };
  const [paragraph, video] = run(
    { type: 'paragraph', children: [image] },
    jsx('Video', { src: '/v.mp4' }),
  );
  expect((paragraph as { children: Image[] }).children[0].url).toBe('/a.png');
  expect(attribute(video, 'src')).toBe('/v.mp4');
});

test('a raw img inside a Badge is prefixed once, the Badge left alone', () => {
  const [badge] = run(
    jsx('Badge', { title: '/not-a-url' }, [
      jsx('img', { src: '/frameworks/logo-react.svg' }),
    ]),
  );
  expect(attribute(badge, 'title')).toBe('/not-a-url');
  const [img] = (badge as MdxJsxFlowElement).children;
  expect(attribute(img, 'src')).toBe('/tutorials/frameworks/logo-react.svg');
});
