import path from 'node:path';
import Link from 'next/link';
import {
  type ComponentProps,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mdxComponents, NewsletterForm } from '@repo/ui';
import { LocalImage } from '@repo/ui/server';
import { afterEach, expect, test } from 'vitest';
import { Annotation } from '../../components/mdx/annotation';
import { host } from '../../constants';
import { A } from '../../components/mdx/a';
import { TutorialCallout } from '../../components/mdx/callout';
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

/** The element types, without the fragment MDX wraps several elements in */
const typesOf = (elements: ReactElement<ElementProps>[]) =>
  elements.map((element) => element.type).filter((type) => type !== Fragment);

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

  const [callout] = ofType(elements, TutorialCallout);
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

test('an annotation keeps its text and its tooltip', async () => {
  const elements = await elementsOf(
    'Storybook is <Annotation tooltip="p < 0.001">23.1%</Annotation> faster.',
  );
  const [annotation] = ofType(elements, Annotation);
  expect(annotation.props.tooltip).toBe('p < 0.001');
  expect(textOf(annotation)).toBe('23.1%');
});

test('the overrides serve root-relative URLs under the base path', async () => {
  const elements = await elementsOf(`
[Setup](/intro-to-storybook/react/en/get-started#setup), [the image](/intro-to-storybook/task.png), [the docs](https://storybook.js.org/docs)

![A task](/intro-to-storybook/task-states-learnstorybook.png)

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
    src: '/tutorials/intro-to-storybook/task-states-learnstorybook.png',
    filePath: path.join(
      process.cwd(),
      'public/intro-to-storybook/task-states-learnstorybook.png',
    ),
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

test('a raw img compiles with a base-path URL', async () => {
  const elements = await elementsOf(
    `<img style={{ maxWidth: '400px' }} src="/ui-testing-handbook/component-testing.gif" alt="Hierarchy" />`,
  );
  const [img] = ofType(elements, 'img');
  expect(img.props).toEqual({
    style: { maxWidth: '400px' },
    src: '/tutorials/ui-testing-handbook/component-testing.gif',
    alt: 'Hierarchy',
  });
});

test('raw links compile to the link override, with one base path', async () => {
  const elements = await elementsOf(`
Read <a href="https://example.com">x</a>, <a href="/guide/react/en/chapter#x">the chapter</a> and <a href="/guide/a.png">the image</a>.
`);
  expect(ofType(elements, 'a')).toEqual([]);
  const links = ofType(elements, A);
  expect(links.map(textOf)).toEqual(['x', 'the chapter', 'the image']);

  const rendered = links.map(
    (link): ReactElement<ElementProps> =>
      A(link.props as ComponentProps<typeof A>),
  );
  // next/link adds the base path itself
  expect(rendered.map((link) => [link.type, link.props.href])).toEqual([
    [mdxComponents.a, 'https://example.com'],
    [Link, '/guide/react/en/chapter/#x'],
    [mdxComponents.a, '/tutorials/guide/a.png'],
  ]);
});

test('raw elements with a Markdown equivalent compile to its component, with their attributes', async () => {
  const elements = await elementsOf(`
<p title="Intro">Some <code className="inline">code</code>.</p>

<h3 className="x">A heading</h3>

<ul className="steps">
  <li id="first">One</li>
</ul>
`);
  expect(typesOf(elements).filter((type) => typeof type === 'string')).toEqual(
    [],
  );

  const [p] = ofType(elements, mdxComponents.p);
  expect(p.props).toMatchObject({ title: 'Intro' });
  expect(textOf(p)).toBe('Some code.');
  const [code] = ofType(elements, mdxComponents.code);
  expect(code.props).toEqual({ className: 'inline', children: 'code' });
  const [ul] = ofType(elements, mdxComponents.ul);
  expect(ul.props).toMatchObject({ className: 'steps' });
  const [li] = ofType(elements, mdxComponents.li);
  expect(li.props).toEqual({ id: 'first', children: 'One' });

  // Only Markdown headings get an id; the heading renders without one
  const [h3] = ofType(elements, mdxComponents.h3);
  expect(h3.props).toEqual({ className: 'x', children: 'A heading' });
  const heading = renderToStaticMarkup(h3);
  expect(heading).toMatch(/^<h3 class="[^"]* x" data-docs-heading="true">/);
  expect(heading).not.toContain(' id=');
  expect(heading).toContain('A heading');
});

test('raw code inside a raw pre stays a plain tag', async () => {
  const elements = await elementsOf(
    '<pre><code>npm run storybook</code></pre>',
  );
  expect(typesOf(elements)).toEqual(['pre', 'code']);
});

test('raw img, figure, figcaption, div and video stay plain tags', async () => {
  const elements = await elementsOf(`
<figure>
  <img src="/a.png" alt="A" />
  <figcaption>A caption</figcaption>
</figure>

<div dir="ltr">Text</div>

<video src="/v.mp4" />
`);
  expect(typesOf(elements)).toEqual([
    'figure',
    'img',
    'figcaption',
    'div',
    'video',
  ]);
  const [img] = ofType(elements, 'img');
  expect(img.props.src).toBe('/tutorials/a.png');
  const [video] = ofType(elements, 'video');
  expect(video.props.src).toBe('/tutorials/v.mp4');
});

test('Markdown links, headings and lists are unaffected', async () => {
  const elements = await elementsOf(`
## A heading

- [A link](/guide/react/en/chapter)
`);
  expect(typesOf(elements)).toEqual([
    mdxComponents.h2,
    mdxComponents.ul,
    mdxComponents.li,
    A,
  ]);
  const [h2] = ofType(elements, mdxComponents.h2);
  expect(h2.props).toEqual({ id: 'a-heading', children: 'A heading' });
  const [link] = ofType(elements, A);
  expect(link.props).toEqual({
    href: '/guide/react/en/chapter',
    children: 'A link',
  });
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

/** The props each Callout in `source` gives `@repo/ui`'s Callout */
async function calloutsOf(source: string): Promise<ElementProps[]> {
  const elements = await elementsOf(source);
  return ofType(elements, TutorialCallout).map((callout) => {
    const rendered: ReactElement<ElementProps> = TutorialCallout(
      callout.props as ComponentProps<typeof TutorialCallout>,
    );
    expect(rendered.type).toBe(mdxComponents.Callout);
    return rendered.props;
  });
}

test('a prompt callout without an action copies its own text', async () => {
  const [callout] = await calloutsOf(
    '<Callout variant="prompt">Run \\`x\\` now.</Callout>',
  );
  expect(callout.action).toEqual({
    label: 'Copy prompt',
    copy: 'Run `x` now.',
    event: 'TutorialCalloutAction',
  });
});

test('an explicit copy action keeps its text and gains the event', async () => {
  const [callout] = await calloutsOf(
    String.raw`<Callout variant="prompt" action={{ label: 'Copy the prompt', copy: 'It\'s "quoted" \\ here', labelOnSuccess: 'Done' }}>Shown text.</Callout>`,
  );
  expect(callout.action).toEqual({
    label: 'Copy the prompt',
    copy: 'It\'s "quoted" \\ here',
    labelOnSuccess: 'Done',
    event: 'TutorialCalloutAction',
  });
});

test('a copy action fills in the values content uses by name', async () => {
  const [callout] = await calloutsOf(
    // eslint-disable-next-line no-template-curly-in-string -- MDX as written
    '<Callout variant="prompt" action={{ label: \'Copy prompt\', copy: `Read ${host}/tutorials/a.md` }}>Shown text.</Callout>',
  );
  expect(callout.action).toEqual({
    label: 'Copy prompt',
    copy: `Read ${host}/tutorials/a.md`,
    event: 'TutorialCalloutAction',
  });
});

test('a link action keeps its href', async () => {
  const [callout] = await calloutsOf(
    "<Callout action={{ label: 'Read the docs', href: 'https://storybook.js.org/docs' }}>Text.</Callout>",
  );
  expect(callout.action).toEqual({
    label: 'Read the docs',
    href: 'https://storybook.js.org/docs',
    event: 'TutorialCalloutAction',
  });
});

test('a feedback callout keeps its link action', async () => {
  const [callout] = await calloutsOf(
    "<Callout variant=\"feedback\" action={{ label: 'Share feedback', href: 'https://example.com/f' }}>Text.</Callout>",
  );
  expect(callout.variant).toBe('feedback');
  expect(callout.action).toEqual({
    label: 'Share feedback',
    href: 'https://example.com/f',
    event: 'TutorialCalloutAction',
  });
});

test('title, icon and variant pass through', async () => {
  const [callout] = await calloutsOf(
    '<Callout variant="warning" title="**Heads up**" icon="🚧">Text.</Callout>',
  );
  expect(callout).toMatchObject({
    variant: 'warning',
    title: '**Heads up**',
    icon: '🚧',
  });
  expect(callout.action).toBeUndefined();
  expect(textOf(callout.children)).toBe('Text.');
});

test('a neutral callout without an action has none', async () => {
  const callouts = await calloutsOf(`
<Callout>Read this first.</Callout>

<Callout variant="neutral">And this.</Callout>
`);
  expect(callouts.map((callout) => callout.action)).toEqual([
    undefined,
    undefined,
  ]);
});

test('a prompt callout copies the words of adjacent blocks apart', async () => {
  const [paragraphs, list] = await calloutsOf(`
<Callout variant="prompt">
One

Two
</Callout>

<Callout variant="prompt">
- Three
- Four
</Callout>
`);
  expect(paragraphs.action).toMatchObject({ copy: 'One Two' });
  expect(list.action).toMatchObject({ copy: 'Three Four' });
});

const invalidAction =
  'Callout action needs a non-empty label and exactly one of copy or href';

test.each([
  ["{ label: 'Go', copy: 'x', href: '/docs' }", 'both copy and href'],
  ["{ label: 'Go' }", 'neither copy nor href'],
  ["{ label: 'Go', copy: '' }", 'an empty copy'],
  ['{}', 'no fields'],
  ["{ copy: 'x' }", 'no label'],
  ["{ label: '', href: '/docs' }", 'an empty label'],
  ["{ label: 'Go', href: 'javascript:alert(1)' }", 'a javascript: href'],
  [
    "{ label: 'Go', href: ' JavaScript:alert(1)' }",
    'a padded javascript: href',
  ],
  ["{ label: 'Go', href: 'data:text/html,x' }", 'a data: href'],
  ["{ label: 'Go', href: 'vbscript:msgbox' }", 'a vbscript: href'],
])('an action %s is rejected (%s)', async (action) => {
  await expect(
    calloutsOf(`<Callout action={${action}}>Text.</Callout>`),
  ).rejects.toThrow(invalidAction);
});

test('an action keeps only the fields Callout uses', async () => {
  const [callout] = await calloutsOf(
    "<Callout action={{ label: 'Go', href: '/docs', event: 'Other', labelOnSuccess: 'Done' }}>Text.</Callout>",
  );
  expect(callout.action).toEqual({
    label: 'Go',
    href: '/docs',
    event: 'TutorialCalloutAction',
  });
});

const originalContext = process.env.CONTEXT;
afterEach(() => {
  if (originalContext === undefined) delete process.env.CONTEXT;
  else process.env.CONTEXT = originalContext;
});

test('author notes render only where drafts do', () => {
  delete process.env.CONTEXT;
  expect(Todo({ children: 'Note' })).not.toBeNull();
  process.env.CONTEXT = 'production';
  expect(Todo({ children: 'Note' })).toBeNull();
});
