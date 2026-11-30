import path from 'node:path';
import Link from 'next/link';
import {
  type ComponentProps,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mdxComponents, NewsletterForm } from '@repo/ui';
import { LocalImage } from '@repo/ui/server';
import { afterEach, expect, test } from 'vitest';
import { A } from '../../components/mdx/a';
import { Badge, Badges } from '../../components/mdx/badges';
import { CodeSnippets } from '../../components/mdx/code-snippets';
import { Img } from '../../components/mdx/img';
import { Todo } from '../../components/mdx/todo';
import { Video } from '../../components/mdx/video';
import { compileTutorialMdx } from './compile';

interface ElementProps {
  children?: ReactNode;
  [key: string]: unknown;
}

/** The elements in `node`, in document order, without rendering any */
function collect(node: ReactNode): ReactElement<ElementProps>[] {
  if (Array.isArray(node)) return node.flatMap(collect);
  if (!isValidElement<ElementProps>(node)) return [];
  return [node, ...collect(node.props.children)];
}

/**
 * Every element the compiled MDX produces, in document order. Components are
 * not rendered: each element is as MDX created it, with the props it passes.
 */
async function elementsOf(
  source: string,
): Promise<ReactElement<ElementProps>[]> {
  const content = await compileTutorialMdx(source);
  const Content = content.type as (props: unknown) => ReactNode;
  return collect(Content(content.props));
}

const textOf = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<ElementProps>(node)) return textOf(node.props.children);
  return '';
};

const ofType = (elements: ReactElement<ElementProps>[], type: unknown) =>
  elements.filter((element) => element.type === type);

const fixture = `
\`\`\`js title="src/Task.js"
export default function Task() {}
\`\`\`

\`\`\`diff
 const a = 1;
-const b = 2;
+const c = 3;
\`\`\`

<Callout>Read this first.</Callout>

<Video src="/intro-to-storybook/demo.mp4" />
`;

test('compiles a title fence, a diff fence, a Callout and a Video', async () => {
  const elements = await elementsOf(fixture);

  const titles = ofType(elements, mdxComponents.figcaption);
  expect(titles.map(textOf)).toEqual(['src/Task.js']);

  const blocks = ofType(elements, mdxComponents.pre);
  expect(blocks.map((block) => block.props.raw)).toEqual([
    'export default function Task() {}\n',
    ' const a = 1;\nconst c = 3;\n',
  ]);

  const [callout] = ofType(elements, mdxComponents.Callout);
  expect(textOf(callout)).toBe('Read this first.');

  const [video] = ofType(elements, Video);
  expect(video.props.src).toBe('/intro-to-storybook/demo.mp4');
});

test('compiles a fence with an unknown language', async () => {
  const elements = await elementsOf('```not-a-language\nx\n```');
  const [block] = ofType(elements, mdxComponents.pre);
  expect(block.props.raw).toBe('x\n');
  expect(textOf(block)).toBe('x');
});

test('a title with brackets and spaces compiles', async () => {
  const elements = await elementsOf(
    '```tsx title="src/app/[id]/my page.tsx"\nx\n```',
  );
  const titles = ofType(elements, mdxComponents.figcaption);
  expect(titles.map(textOf)).toEqual(['src/app/[id]/my page.tsx']);
  const [block] = ofType(elements, mdxComponents.pre);
  expect(block.props.raw).toBe('x\n');
});

test('groups package-manager fences into the CodeSnippets wrapper', async () => {
  const elements = await elementsOf(`
\`\`\`sh packageManager="npm"
npx storybook init
\`\`\`

\`\`\`sh packageManager="yarn"
yarn dlx storybook init
\`\`\`
`);
  expect(ofType(elements, mdxComponents.pre)).toEqual([]);
  const [group] = ofType(elements, CodeSnippets);
  expect(JSON.parse(group.props.blocks as string)).toEqual([
    { lang: 'sh', value: 'npx storybook init', packageManager: 'npm' },
    { lang: 'sh', value: 'yarn dlx storybook init', packageManager: 'yarn' },
  ]);

  const rendered = await CodeSnippets({ blocks: group.props.blocks as string });
  const { content } = rendered.props as {
    content: {
      language: string;
      packageManager: string;
      raw: string;
      content: string;
    }[];
  };
  expect(
    content.map(({ language, packageManager, raw }) => ({
      language,
      packageManager,
      raw,
    })),
  ).toEqual([
    { language: 'sh', packageManager: 'npm', raw: 'npx storybook init' },
    { language: 'sh', packageManager: 'yarn', raw: 'yarn dlx storybook init' },
  ]);
  expect(content[0].content).toContain('data-rehype-pretty-code-figure');
  expect(content[1].content).toContain('yarn');
});

test('uses the app overrides for links, images and the custom elements', async () => {
  const elements = await elementsOf(`
See [the setup](/intro-to-storybook/react/en/get-started#setup).

![A task](/intro-to-storybook/task.png)

<Badges>
  <Badge><img src="/frameworks/logo-react.svg" alt="" /> React</Badge>
</Badges>

<Todo>Check the numbers.</Todo>

<NewsletterForm />
`);
  const [link] = ofType(elements, A);
  expect(link.props.href).toBe(
    '/intro-to-storybook/react/en/get-started#setup',
  );
  const [image] = ofType(elements, Img);
  expect(image.props).toMatchObject({
    src: '/intro-to-storybook/task.png',
    alt: 'A task',
  });
  expect(ofType(elements, Badges)).toHaveLength(1);
  expect(textOf(ofType(elements, Badge)[0])).toContain('React');
  expect(textOf(ofType(elements, Todo)[0])).toBe('Check the numbers.');
  expect(ofType(elements, NewsletterForm)).toHaveLength(1);
});

test('the overrides serve root-relative URLs under the base path', async () => {
  const elements = await elementsOf(`
[Setup](/intro-to-storybook/react/en/get-started#setup), [the image](/intro-to-storybook/task.png), [the docs](https://storybook.js.org/docs)

![A task](/intro-to-storybook/task.png)

<Video src="/intro-to-storybook/demo.mp4" />

<Badges>
  <Badge><img src="/frameworks/logo-react.svg" alt="" /> React</Badge>
  <Badge>
    <img src="/icon-storybook.png" alt="" /> Storybook
  </Badge>
</Badges>
`);

  const links = ofType(elements, A).map(
    (link): ReactElement<ElementProps> =>
      A(link.props as ComponentProps<typeof A>),
  );
  expect(links.map((link) => [link.type, link.props.href])).toEqual([
    [Link, '/intro-to-storybook/react/en/get-started/#setup'],
    [mdxComponents.a, '/tutorials/intro-to-storybook/task.png'],
    [mdxComponents.a, 'https://storybook.js.org/docs'],
  ]);

  const [image] = ofType(elements, Img);
  const localImage = Img(image.props as ComponentProps<typeof Img>);
  expect(localImage?.type).toBe(LocalImage);
  expect(localImage?.props).toMatchObject({
    src: '/tutorials/intro-to-storybook/task.png',
    filePath: path.join(process.cwd(), 'public/intro-to-storybook/task.png'),
    alt: 'A task',
  });

  const [video] = ofType(elements, Video);
  const videoElement: ReactElement<ElementProps> = Video({
    src: video.props.src as string,
  });
  expect(videoElement.props.src).toBe('/tutorials/intro-to-storybook/demo.mp4');

  const badgeImages = ofType(elements, Badge)
    .flatMap((badge) =>
      collect(Badge(badge.props as ComponentProps<typeof Badge>)),
    )
    .filter((element) => element.type === 'img')
    .map((element) => element.props.src);
  expect(badgeImages).toEqual([
    '/tutorials/frameworks/logo-react.svg',
    '/tutorials/icon-storybook.png',
  ]);
});

test('a video keeps its width or its controls', async () => {
  const elements = await elementsOf(`
<Video src="/intro-to-storybook/a.mp4" width={480} />

<Video src="/intro-to-storybook/b.mp4" controls />

<Video src="/intro-to-storybook/c.mp4" />
`);
  const videos = ofType(elements, Video);
  expect(videos.map((video) => video.props)).toEqual([
    { src: '/intro-to-storybook/a.mp4', width: 480 },
    { src: '/intro-to-storybook/b.mp4', controls: true },
    { src: '/intro-to-storybook/c.mp4' },
  ]);

  const [fixedWidth, withControls, plain] = videos.map((video) =>
    renderToStaticMarkup(video),
  );
  expect(fixedWidth).toBe(
    '<div class="mx-auto mb-6" style="max-width:480px"><video autoplay="" class="w-full" loop="" muted="" playsinline=""><source src="/tutorials/intro-to-storybook/a.mp4" type="video/mp4"/></video></div>',
  );
  expect(withControls).toBe(
    '<video autoplay="" class="mb-6" controls="" muted="" playsinline=""><source src="/tutorials/intro-to-storybook/b.mp4" type="video/mp4"/></video>',
  );
  expect(plain).toBe(
    '<video autoplay="" class="mb-6" loop="" muted="" playsinline=""><source src="/tutorials/intro-to-storybook/c.mp4" type="video/mp4"/></video>',
  );
});

test('raw img and a elements compile with base-path URLs', async () => {
  const elements = await elementsOf(`
<img style={{ maxWidth: '400px' }} src="/ui-testing-handbook/component-testing.gif" alt="Hierarchy" />

Read <a href="/intro-to-storybook/react/en/get-started#setup">the setup</a> or <a href="https://storybook.js.org/docs">the docs</a>.
`);
  const [img] = ofType(elements, 'img');
  expect(img.props).toEqual({
    style: { maxWidth: '400px' },
    src: '/tutorials/ui-testing-handbook/component-testing.gif',
    alt: 'Hierarchy',
  });
  expect(ofType(elements, 'a').map((link) => link.props.href)).toEqual([
    '/tutorials/intro-to-storybook/react/en/get-started/#setup',
    'https://storybook.js.org/docs',
  ]);
});

test('a raw img inside a Badge ends up with one base-path prefix', async () => {
  const elements = await elementsOf(
    '<Badges>\n  <Badge><img src="/frameworks/logo-react.svg" alt="" /> React</Badge>\n</Badges>',
  );
  const [badge] = ofType(elements, Badge);
  const [img] = collect(
    Badge(badge.props as ComponentProps<typeof Badge>),
  ).filter((element) => element.type === 'img');
  expect(img.props.src).toBe('/tutorials/frameworks/logo-react.svg');
});

const context = process.env.CONTEXT;
afterEach(() => {
  process.env.CONTEXT = context;
});

test('author notes render only where drafts do', () => {
  delete process.env.CONTEXT;
  expect(Todo({ children: 'Note' })).not.toBeNull();
  process.env.CONTEXT = 'production';
  expect(Todo({ children: 'Note' })).toBeNull();
});
