# Storybook Tutorials

This app serves [storybook.js.org/tutorials](https://storybook.js.org/tutorials/): the index of guides, one page per guide and one page per chapter, in every framework and language a chapter is written in. It is a Next.js app (App Router) with `basePath: '/tutorials'` and trailing slashes on every URL. Pages are generated statically from the MDX files in `content/`; images and videos live in `public/`. Presentational components come from `@repo/ui`, so chapters share their prose styles, code blocks and snippets with the docs.

How this app differs from the Gatsby site it replaces is recorded in [MIGRATION-DECISIONS.md](./MIGRATION-DECISIONS.md).

## Running the app

From the repository root:

```sh
npm install
npm run build:ui            # builds the @repo/ui stylesheet the app imports
npm run dev -w tutorials    # http://localhost:3002/tutorials/
```

Run `npm run build:ui` again after changing classes in `packages/ui`.

In the development server, pages refresh by themselves when a file under `content/` changes, keeping their scroll position. Next does not watch these files, because pages read them from disk rather than importing them. Instead the app watches `content/` itself and tells open pages through server-sent events from `app/dev/content-changes/route.dev.ts`. Route files named `route.dev.ts` exist only in the development server (see `pageExtensions` in `next.config.mjs`), and the component that listens is imported only in development, so production builds contain neither. Refreshing needs recursive file watching, which Node.js 18 lacks on Linux; there, pages read the content again on every request but do not refresh by themselves.

Other scripts, run with `npm run <script> -w tutorials`:

| Script      | What it does                                                              |
| ----------- | ------------------------------------------------------------------------- |
| `build`     | `next build`: generates every page                                        |
| `start`     | Serves the last build on port 3002                                        |
| `lint`      | ESLint on `app`, `components`, `lib` and the test files at the app's root |
| `typecheck` | `tsc --noEmit`                                                            |
| `test`      | Unit tests and content tests (see below)                                  |

`npm run build:tutorials` at the root builds `@repo/ui` and then the app through Turborepo. This is the command the deployment runs.

### Environment variables

| Variable                      | Purpose                                                                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_ALGOLIA_API_KEY` | Search in the header and on the 404 page                                                                                                                                                   |
| `CONTEXT`                     | Set by Netlify to the kind of deploy. When it is `production`, draft guides are left out of the build. Anywhere else, including a local `npm run dev` or `npm run build`, drafts are built |

To see what production will contain, build with `CONTEXT=production npm run build -w tutorials`.

### Tests

Run `npm run test -w tutorials` before opening a pull request that changes content. Besides the unit tests in `lib/` and `components/`, `content.test.ts` checks the whole content tree:

- every guide and chapter compiles through the site's MDX pipeline, and every `Callout` in it renders, so a malformed `action` fails;
- every root-relative image, video or file referenced in a published guide exists in `public/` (in a draft guide a missing file is printed as a warning instead);
- every root-relative link to a tutorial page points at a guide or chapter that exists;
- every framework and language directory has an entry in the translation-status file, and every framework has a logo in `public/frameworks/`;
- every entry in a guide's `toc` exists in at least one framework and language of that guide;
- a chapter sets `commit` or `branch` only in a guide with a `codeGithubUrl`, since the link needs the repository;
- every guide's `coverImagePath`, `thumbImagePath` and `public/<guide>/opengraph-cover.jpg` exist;
- every `packageManager` fence meta is quoted, and every component used in content is one the site provides;
- content runs no code: there is no `import` or `export`, every expression outside code is a comment or an attribute value written out (see [Writing MDX](#writing-mdx)), and no `Callout` title contains `<` or `>`;
- every URL in content (Markdown links and images, raw `href`, `src` and `poster` attributes, a `Callout` action's `href` and links in a `Callout` title) is an `http:`, `https:` or `mailto:` URL, or has no scheme: a root-relative or relative path or a hash. Any other scheme, such as `javascript:` or `data:`, fails. Title links are read as Markdown parsers read them, which misses some malformed links the page's title renderer still turns into links (Follow-up 9 in [MIGRATION-DECISIONS.md](./MIGRATION-DECISIONS.md));
- no raw `p`, `ul`, `ol`, `li`, `hr`, `table`, `tr`, `td` or `th` element has attributes.

A few tests also record the content as it is today: the list of guides and the number of chapters, the number of videos of each kind, that each guide index has exactly one `##` heading (`What you'll build`), the snippet groups and callouts of the AI guide's `get-started` chapter, and the prompt in its `storybook-for-product-teams` chapter. When a change alters one of these on purpose, update the expected value in `content.test.ts` in the same pull request.

Three more tests cover the whole site:

- `markdown.test.ts` generates the Markdown of every guide, whole guide and chapter in the content tree, and `llms.txt` (see [Markdown for agents](#markdown-for-agents)). It checks that no JSX or MDX comment is left outside code and, in published guides, that every link and image URL is absolute or a hash, that every link to tutorial Markdown names a published document, and that titles appear as written. A content change can fail it, as it can fail `content.test.ts`.
- `cache-headers.test.ts` checks that the page URLs answering HTML or Markdown by `Accept` are exactly the URLs that carry `Netlify-Vary: header=Accept`, and that every Markdown response sends `Vary: Accept`, so that no cache serves a browser the Markdown of a page or an agent its HTML.
- `next-config.test.ts` checks that `route.dev.ts` files are routes in the development server and in no production phase.

## Deploying

The app is deployed as its own Netlify site. storybook.js.org reaches it through this proxy rule in `apps/frontpage/lib/generateRedirects/static-redirects`:

```
/tutorials/*    https://storybook-tutorials.netlify.app/tutorials/:splat    200
```

The main site also reads this app's sitemap, `/tutorials/sitemap/sitemap-0.xml`, in `apps/frontpage/app/tutorials/sitemap.ts` and `apps/frontpage/scripts/copy-other-sitemaps.ts`.

### Netlify settings

| Setting               | Value                         |
| --------------------- | ----------------------------- |
| Base directory        | The repository root (empty)   |
| Package directory     | `apps/tutorials`              |
| Build command         | `npm run build:tutorials`     |
| Publish directory     | `apps/tutorials/.next`        |
| Environment variables | `NEXT_PUBLIC_ALGOLIA_API_KEY` |

`build:tutorials` is defined in the root `package.json` and the workspace's dependencies install from the root `package-lock.json`, so the build runs from the repository root; the app, and the `.next` directory its build writes, are in `apps/tutorials`. `build:tutorials` runs `turbo run build --filter=tutorials`, which builds `@repo/ui` and then the app. These values follow from how the workspace is laid out and have not been run on Netlify from this repository: the deploy-preview check below is what confirms them.

`turbo.json` passes `CONTEXT` and `NEXT_PUBLIC_ALGOLIA_API_KEY` through to the build. Netlify sets `CONTEXT` to the kind of deploy; do not set it by hand, since production builds rely on its value `production` to leave out draft guides.

The build output is Next's `.next` directory, not a static export: the redirects defined in `next.config.mjs` (`/` to `/tutorials/`, and `/tutorials/create-an-addon` to the docs page on writing addons) are served by Next.

The index, guide and chapter page URLs answer with HTML or, to a request that asks for Markdown and not HTML, with the page's Markdown. Their responses therefore carry `Netlify-Vary: header=Accept`, so Netlify's CDN caches the two apart; the Markdown responses also send `Vary: Accept` for other caches. A new page that answers by `Accept` must be added to `negotiatedPages` in `next.config.mjs`, which drives both the rewrites and that header.

The site goes live when the `storybook-tutorials` Netlify site is pointed at this repository with these settings, or when a new site is created and the host in the proxy rule above is changed to it.

### Checking a deploy preview

This app serves its `public/` directory under a base path, which no other app in this repository does on Netlify, and every image and video depends on it. Before the proxy points at a new site, open a deploy preview and load:

1. a chapter page, for example `/tutorials/intro-to-storybook/react/en/simple-component/`;
2. an image, for example `/tutorials/intro-to-storybook/task-states-learnstorybook.png`;
3. a video, for example `/tutorials/intro-to-storybook/inprogress-task-states-9-0.mp4`;
4. the sitemap, `/tutorials/sitemap/sitemap-0.xml`.

All four must return the file, not a 404. A deploy preview builds draft guides, so the AI guide is in the sitemap there and not in production. If the page loads but the image and video do not, the host is not serving `public/` under the base path. Any remedy must leave `public/` where it is during `next build`: Markdown images read their dimensions from the files there while the pages are generated, and an image whose file is missing is shown as a broken image without failing the build. Files can therefore only be copied to where the host serves them from after the build.

### Checking Markdown and caching

Run this check on every deploy preview that changes how pages or their Markdown are served, and on the live site after each such deploy. A page URL answers with HTML or with Markdown depending on the request's `Accept` header, and two Netlify caches sit in front of it: the tutorials site's own CDN, and storybook.js.org's, which proxies `/tutorials/*`. If either cache stored one answer for both, browsers would be served a chapter's raw Markdown.

Set `SITE` to the deploy preview's origin, for example:

```bash
SITE=https://deploy-preview-123--storybook-tutorials.netlify.app
```

1. Fetch a chapter's Markdown, a whole guide and `llms.txt`. Each must answer `200`, the first two with `text/markdown; charset=utf-8` and `llms.txt` with `text/plain; charset=utf-8`.

   ```bash
   curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$SITE/tutorials/intro-to-storybook/react/en/simple-component.md"
   ```

   ```bash
   curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$SITE/tutorials/intro-to-storybook/react/en.md"
   ```

   ```bash
   curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$SITE/tutorials/llms.txt"
   ```

2. Request one chapter page's URL four times, alternately asking for Markdown and as a browser does, so that the third and fourth requests can be answered from the cache. Every Markdown request must answer `text/markdown; charset=utf-8` and every browser request `text/html; charset=utf-8`. The last column is Netlify's `Cache-Status` header, which shows whether the cache answered.

   ```bash
   for accept in 'text/markdown' 'text/html,application/xhtml+xml,*/*;q=0.8' 'text/markdown' 'text/html,application/xhtml+xml,*/*;q=0.8'; do curl -s -o /dev/null -H "Accept: $accept" -w "$accept: %{http_code} %{content_type} | %header{cache-status}\n" "$SITE/tutorials/intro-to-storybook/react/en/simple-component/"; done
   ```

3. Once storybook.js.org's proxy points at the deployed site, repeat step 2 through it:

   ```bash
   for accept in 'text/markdown' 'text/html,application/xhtml+xml,*/*;q=0.8' 'text/markdown' 'text/html,application/xhtml+xml,*/*;q=0.8'; do curl -s -o /dev/null -H "Accept: $accept" -w "$accept: %{http_code} %{content_type} | %header{cache-status}\n" "https://storybook.js.org/tutorials/intro-to-storybook/react/en/simple-component/"; done
   ```

A browser request answered with Markdown, or a Markdown request answered with HTML, means a cache is not keeping the two apart. The headers that should keep them apart are described under [Deploying](#deploying); `cache-headers.test.ts` checks that the app sends them, so the cause is in a cache in front of it.

## Content

```
content/
  <guide>/
    index.mdx                              the guide page
    <framework>/<language>/<chapter>.mdx   a chapter
public/
  <guide>/…                                the guide's images and videos
```

The file path is the URL: `content/intro-to-storybook/react/en/get-started.mdx` is served at `/tutorials/intro-to-storybook/react/en/get-started/`. Every guide has a framework level, even when it covers a single framework; a language directory directly under a guide fails the build. Language directories are named after locales listed in `lib/i18n/locales.ts` (`en`, `es`, `pt`, `ja`, `ko`, `zh-CN`, `zh-TW`, `it`, `fr`, `nl`, `de`, `ar`); any other name fails the build.

Frontmatter is validated when the content is read (`lib/content/schema.ts`). A missing required field, a value of the wrong type or a field the schema does not know fails the build with the file name and the field.

### Add a guide

1. Create `content/<guide>/index.mdx`. The directory name is the guide's URL slug. Fill in the [guide frontmatter](#guide-frontmatter), using an existing guide as an example.
2. Write the guide body in MDX under the frontmatter. It is shown on the guide page beside the overview and table of contents. Existing guides open it with a `## What you'll build` section listing the technologies in [`Badges`](#badges-and-badge).
3. Add a cover image, a thumbnail and `public/<guide>/opengraph-cover.jpg` (the image shown when the guide is shared on social media).
4. Add the guide's chapters (below) and its entries in the [translation-status file](#translation-status).
5. Set `draft: true` while the guide is unfinished (see [Drafts and author notes](#drafts-and-author-notes)).
6. Open `http://localhost:3002/tutorials/<guide>/`.

The guide page's table of contents, chapter count and "Get started" button use the guide's React English chapters (`<guide>/react/en/`), so a guide needs those.

### Add a chapter

1. Create `content/<guide>/<framework>/<language>/<chapter>.mdx`. The file name is the chapter's URL slug and must be the same in every framework and language, so that readers switching framework or language land on the same chapter.
2. Fill in the [chapter frontmatter](#chapter-frontmatter) and write the chapter in MDX.
3. Add the slug to the guide's `toc` where the chapter belongs. `toc` sets the order of chapters in the table of contents, in the chapter list beside each chapter, and for "Next chapter". A translation that has no file for a `toc` entry skips it. A chapter file whose slug is not in `toc` is still built, but no list links to it.
4. Open `http://localhost:3002/tutorials/<guide>/<framework>/<language>/<chapter>/`.

A new framework directory also needs a logo at `public/frameworks/logo-<framework>.svg` for the framework menu; the content tests check that it exists. Its name is shown capitalised (`vue` is "Vue"); add names that capitalise differently to `lib/frameworks.ts`.

### Add a translation

1. Create `content/<guide>/<framework>/<language>/` and add the chapters you have translated, with the same file names as the English chapters. Translate the frontmatter `title`, `description` and `tocTitle` as well as the body; keep `commit` as it is.
2. Add the translation to the [translation-status file](#translation-status) with the Storybook version it was written for.
3. If the language is not yet listed in `lib/i18n/locales.ts`, add it there:
   - its code to `locales`, as it will appear in URLs;
   - its name in its own language to `localeNames`;
   - if it is written right to left, a case in `getLocaleDirection` (only `ar` is today);
   - an entry in `translations` in `lib/i18n/get-dictionary.ts`. That is either a dictionary in `lib/i18n/dictionaries/<code>.ts` with the chapter-page strings you have translated (the "translation out of date" notice, "Chapters", "Next chapter" and so on; see `dictionaries/en.ts`), or `{}`. Any string a dictionary leaves out is shown in English.

Chapters in that language are marked with its `lang` and `dir` on the page. The rest of the site (header, footer, index and guide pages) is in English.

Readers who switch language on a chapter land on the same chapter in that language. If that translation has no such chapter, they land on its first chapter; if there is no translation for the current framework, on the framework's first English chapter.

### Translation status

`lib/content/translation-status.ts` holds `storybookVersion`, the Storybook major version the guides are written for, and `tutorialStatus`, the version each translation was last updated for, by guide, framework and language:

```ts
export const storybookVersion = 10;

export const tutorialStatus = {
  'intro-to-storybook': {
    react: { en: 10, es: 8.3, ko: 10 /* … */ },
  },
};
```

A chapter whose translation's version differs from `storybookVersion` shows a notice that the translation is out of date, with a link to the chapter's file on GitHub. When you bring a translation up to date, set its version to `storybookVersion`. When the English guides move to a new Storybook version, raise `storybookVersion` and the versions of the translations updated with them; every other translation then shows the notice. Every framework and language directory needs an entry, or the content tests fail.

## Frontmatter

### Guide frontmatter

Required:

| Field             | Type     | Used for                                                                                                                          |
| ----------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `title`           | string   | The guide's name, on its card, its page and in page titles                                                                        |
| `description`     | string   | A short description, on the guide's card on the index page and in its page description for search engines and social media        |
| `heroDescription` | string   | The text in the guide page's hero: why the guide matters                                                                          |
| `overview`        | string   | The "Overview" section on the guide page: what the reader will learn                                                              |
| `order`           | number   | Position on the index page, ascending                                                                                             |
| `themeColor`      | string   | Background of the guide's card and hero; any CSS colour. White text sits on it, so pick a colour dark enough for small white text |
| `toc`             | string[] | Chapter slugs in reading order                                                                                                    |

Optional:

| Field               | Type           | Used for                                                                                                                                                                                                                 |
| ------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `coverImagePath`    | string         | The image in the guide page's hero, e.g. `/guide-cover/intro.svg`. Every current guide has one, and the content tests require it                                                                                         |
| `thumbImagePath`    | string         | The image on the guide's card on the index page, e.g. `/guide-thumb/intro.svg`. Also required by the content tests                                                                                                       |
| `themeGradientName` | string         | A named gradient used instead of `themeColor` on the card and hero: `sunrise` or `aiAurora`, defined in `packages/ui/src/guide/theme-background.ts`. An unknown name falls back to `themeColor`, which is still required |
| `heroAnimationName` | string or null | `float` makes the hero image float gently (not for readers who prefer reduced motion). Any other value, or `null`, shows it still                                                                                        |
| `isNew`             | boolean        | Shows a "New" marker on the guide's card. Remove it once the guide is no longer new                                                                                                                                      |
| `codeGithubUrl`     | string         | The repository with the guide's example code. With a chapter's `commit` or `branch`, it adds a link to that commit or branch at the end of the chapter                                                                   |
| `contributorCount`  | string         | Shown as the "Contributors" figure in the hero, e.g. `'42+'`. It is counted by hand                                                                                                                                      |
| `authors`           | list of people | Shown under "Author" or "Authors" on the guide page                                                                                                                                                                      |
| `contributors`      | list of people | Shown under "Reviewed by" on the guide page                                                                                                                                                                              |
| `twitterShareText`  | string         | The text of the tweet readers can share from the end of every chapter. The guide's URL is added to it                                                                                                                    |
| `draft`             | boolean        | `true` leaves the guide out of production (see below)                                                                                                                                                                    |

A person is written as:

<!-- prettier-ignore -->
```yaml
authors:
  [
    {
      src: 'https://avatars2.githubusercontent.com/u/132554',
      name: 'Tom Coleman',
      detail: 'Storybook core',
    },
  ]
```

`src` is the avatar's URL and `detail` the line shown under the name. All three are required.

### Chapter frontmatter

| Field         | Required | Used for                                                                                                                                                                                                                                                              |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | yes      | The chapter's heading and page title                                                                                                                                                                                                                                  |
| `description` | yes      | Shown under the title, in the guide's table of contents, on the "Next chapter" link and as the page description                                                                                                                                                       |
| `tocTitle`    | no       | A shorter title for the chapter lists                                                                                                                                                                                                                                 |
| `commit`      | no       | The short hash of the commit in the guide's `codeGithubUrl` repository that matches the end of the chapter. Quote it (`commit: '1e576c5'`): unquoted, YAML reads some hashes, such as `1234567` or `1e57605`, as numbers, and the build fails                         |
| `branch`      | no       | The branch of the guide's `codeGithubUrl` repository whose code matches the end of the chapter, for example `branch: 'chapter-2'`. Use it instead of `commit`: a chapter with both fails the build. A name YAML reads as a number, such as `2024`, must be quoted too |

## Writing MDX

Chapters and guide bodies are [MDX](https://mdxjs.com/): Markdown with JSX. Markdown works as usual, including GitHub-flavoured tables and task lists. Headings get an anchor link. A few things differ from plain Markdown:

- `{` and `}` start a JavaScript expression. Write them as `\{` and `\}` in prose (inside code spans and code blocks they are literal). Content uses expressions only for comments and attribute values written out, and has no `import` or `export`; the content tests reject anything else, so content never runs code. An attribute value is a string, number or boolean (`width={480}`), an object of those (`style={{ maxWidth: '400px' }}`), or a template string whose placeholders are names the site provides: ``action={{ label: 'Copy prompt', copy: `Read ${host}/tutorials/…` }}``. `host` is the only name today: the site's origin, `http://localhost:3002` under `next dev` and `https://storybook.js.org` in every build, deploy previews included. Names are added to `contentScope` in `lib/mdx/content-values.ts`; the page and its Markdown both fill them in. Names are not available in prose: `{host}` in text fails the content tests.
- `<` followed by a letter starts a JSX element. Write `\<` in prose.
- Comments are `{/* … */}`, not `<!-- … -->`.
- Indented code blocks do not exist; use fenced code blocks.
- Markdown inside a JSX element is parsed as Markdown, unlike inside an HTML block in plain Markdown.

### Code blocks

Fenced code blocks are highlighted like the docs and every block has a copy button.

Give a block a title, usually the file it shows, with `title="…"` after the language:

````md
```js title="src/components/Task.jsx"
export default function Task() {}
```
````

A `diff` block shows a whole file with the lines of this step marked: lines starting with `+` are added, lines starting with `-` removed. Its copy button copies the file as it should be after the step: lines starting with `-` are left out, and from a line starting with `+` only that `+` is removed. Everything after it is kept, including a space, so write the `+` or `-` directly in front of the line as it should be copied, indentation included:

````md
```diff title=".storybook/main.ts"
const config: StorybookConfig = {
-  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx)'],
+  stories: ['../src/components/**/*.stories.@(ts|tsx)'],
  staticDirs: ['../public'],
```
````

This copies `  stories: ['../src/components/**/*.stories.@(ts|tsx)'],` with its two spaces of indentation. A line written `+ import '../src/index.css';` copies with a leading space. Do not start an unchanged line with `-` or `+`.

This copy behaviour applies in the tutorials: the app compiles MDX with `MDXRemoteOptionsWithDiffCopy` from `@repo/ui`. Other apps can use it through `@repo/ui`, but the docs do not; their `diff` blocks copy as written, `+` and `-` included.

The same command for several package managers goes in adjacent fences with `packageManager="…"`. They are shown as one snippet with a package-manager menu, as in the docs; the reader's choice applies to every such snippet on this site and in the docs. The value must be quoted and be one of `npm`, `npx`, `yarn` or `pnpm`; any other value fails the build. Blank lines between the fences are fine; any other content between them starts a new snippet.

````md
```sh packageManager="npm"
npm create storybook@latest
```

```sh packageManager="pnpm"
pnpm create storybook@latest
```

```sh packageManager="yarn"
yarn create storybook
```
````

### Callout

An aside, set off from the text. The content is Markdown.

<!-- prettier-ignore -->
```mdx
<Callout>
💡 Each chapter is linked to a working commit to help you stay in sync.
</Callout>
```

`Callout` also takes these props, all optional:

- `variant`: `neutral` (the default), `positive`, `info`, `warning`, `prompt` or `feedback`. `info`, `warning`, `prompt` and `feedback` come with an icon. A `feedback` callout asks readers for their input: a teal outline with no background. Write the request as its text and, with an `action`, link to where feedback goes. It has no default action, and its button is teal rather than blue.
- `title`: a line above the text, in the text's weight. It takes inline Markdown, such as `**Breaking change**` for a bold title or a link, not HTML: the content tests reject `<` and `>` in a title.
- `icon`: an emoji that sets or replaces the variant's icon, e.g. `icon="✅"`.
- `action`: a button at the end of the callout. It either copies a text, `action={{ label: 'Copy prompt', copy: '…' }}`, or opens a link, `action={{ label: 'Read more', href: 'https://…' }}`. A copy button reads "Copied!" for a moment after it is clicked; `labelOnSuccess: '…'` changes that text, and `labelOnSuccess: null` keeps the label. Write the values as quoted strings (or `null` for `labelOnSuccess`): the content tests reject anything else. The site sends the same analytics event for every callout action, so `action` takes no `event`. A link's `href` is used as written: unlike a [link](#links) in the text, a root-relative `href` does not get `/tutorials` and its target is not checked, so write a full URL. It must be an `http:`, `https:` or `mailto:` URL or a path; any other scheme, such as `javascript:`, fails the content tests and the build.

<!-- prettier-ignore -->
```mdx
<Callout variant="warning" title="**Breaking change**">
This API was removed in 9.0.
</Callout>

<Callout variant="prompt">Add stories for every state of the Button component.</Callout>

<Callout variant="feedback" action={{ label: 'Share feedback', href: 'https://…' }}>
How is this guide working for you? Tell us what helped and what got in the way.
</Callout>
```

A `prompt` callout without an `action` has a "Copy prompt" button that copies the callout's text as a reader sees it: a link copies as its text, not its URL. To copy something else, such as a longer prompt than the callout shows, give it an `action` with `copy`.

### Video

A short screen recording: an MP4 under `public/`, playing silently on a loop, like a GIF.

```mdx
<Video src="/intro-to-storybook/inprogress-task-states-9-0.mp4" />
<Video src="/intro-to-storybook/visual-regression-testing.mp4" width={480} />
<Video src="/intro-to-storybook/inprogress-task-states.mp4" controls />
```

Without `width` the video is shown at its own size, no wider than the column. `width` is a maximum in pixels: the video is centred and no wider than that, and shrinks on narrower screens. `controls` shows the player's controls; the video then plays once instead of looping.

### Images and other files

Images use Markdown syntax: `![Alt text](/intro-to-storybook/task-states-learnstorybook.png)`. They are shown at the size of the file, scaled down to fit the column, so export them at the size they should appear and keep their file size down: they are not resized or compressed when the site is built.

Images, videos and other files are referenced by root-relative URLs, the file's path under `public/` without `/tutorials`: a file at `public/intro-to-storybook/demo.png` is written `/intro-to-storybook/demo.png`. The site adds the base path. Use single slashes; the content tests reject `//` in a path.

### Links

A root-relative link without a file extension is a link to a tutorial page, written without `/tutorials`: `[the next chapter](/intro-to-storybook/react/en/data/)`. It must point at a page that exists, or the content tests fail. Link to the rest of storybook.js.org, such as the docs, with a full URL.

### Badges and Badge

The row of technologies in a guide's "What you'll build" section. Each `Badge` holds an icon and a name:

```mdx
<Badges>
  <Badge>
    <img src="/frameworks/logo-react.svg" /> React
  </Badge>
  <Badge>
    <img src="/frameworks/logo-vue.svg" /> Vue
  </Badge>
</Badges>
```

### NewsletterForm

`<NewsletterForm />` is the Storybook newsletter signup form. The `conclusion` chapters use it.

### Drafts and author notes

A guide with `draft: true` in its frontmatter is built in development and on deploy previews, and left out of production entirely: no card on the index page, no guide or chapter pages, no sitemap entries. In a draft guide a missing image is reported by the tests instead of failing them, and shows on the page as a broken image, with its alt text, until the file is added.

`<Todo>` holds a note for authors. It is shown, as a warning, only where drafts are built, so it never reaches production, whatever guide it is in.

```mdx
<Todo>Add the results of the evaluation.</Todo>
```

### Raw HTML

HTML in MDX is JSX, so it follows JSX's rules:

- `class` is `className`, and `for` is `htmlFor`;
- void elements are self-closed: `<img src="…" />`, `<br />`;
- `style` takes an object: `style={{ maxWidth: '480px', margin: '0 auto' }}`;
- every element is closed, and attribute values are quoted strings or `{expressions}`.

Write a block element either with its opening and closing tags on lines of their own and the content between them, or with tag, content and closing tag on one line.

Raw `a`, `p`, `h1` to `h5`, `ul`, `ol`, `li`, `code`, `hr` and table elements are rendered by the same components as their Markdown equivalents, so they look the same; a raw link to a tutorial page behaves like a Markdown one. The components for `p`, `ul`, `ol`, `li`, `hr` and table elements render only their content, so the content tests reject attributes on those elements. Other elements (`img`, `video`, `source`, `figure`, `figcaption`, `div`, `details` and so on) are rendered as written. On raw `img`, `source` and `video` elements, root-relative `src` and `poster` values are served under the base path; on other elements they are left as written. A raw `img` directly in a chapter is centred with space around it, and one with an inline `max-width` shrinks on narrow screens. Prefer Markdown and the components above wherever they will do.

In right-to-left chapters, wrap left-to-right passages such as English terminal output in `<div dir="ltr">`. Code blocks are always left to right.

## Markdown for agents

Every tutorial page is also served as Markdown, for agents and other tools that read text rather than HTML. All URLs are under `https://storybook.js.org/tutorials`:

| Markdown                                | URL                                            | Page it mirrors  |
| --------------------------------------- | ---------------------------------------------- | ---------------- |
| Chapter                                 | `/<guide>/<framework>/<language>/<chapter>.md` | the chapter page |
| Guide overview                          | `/<guide>.md`                                  | the guide page   |
| Whole guide, one framework and language | `/<guide>/<framework>/<language>.md`           | none             |
| Index                                   | `/llms.txt`                                    | the index page   |

A page's own URL answers with the same Markdown when the request's `Accept` header contains `text/markdown` and not `text/html`, the rule the docs follow; the index page answers such a request with `llms.txt`. Each chapter, guide and index page links its Markdown with `<link rel="alternate" type="text/markdown">`. Markdown is served as `text/markdown; charset=utf-8` and `llms.txt` as `text/plain; charset=utf-8`; chapter and whole-guide responses carry `Content-Language` with the chapter's language. Draft guides follow the same rule as their pages: their Markdown is not served in production, and `llms.txt` does not list them there. The sitemap lists only HTML pages.

### The whole-guide URL

To point an agent at a whole guide, for example from a prompt in a chapter, cite its whole-guide URL:

```
https://storybook.js.org/tutorials/<guide>/<framework>/<language>.md
```

For example, `https://storybook.js.org/tutorials/intro-to-storybook/react/en.md` is every chapter of the React tutorial in English, in one document. The URL follows from the content's directories (`content/<guide>/<framework>/<language>/`), so it exists for every framework and language a guide has chapters in, and stays the same as chapters are added or renamed.

### What each document contains

- **Chapter:** the title as a `#` heading and the description, then a quoted line naming the guide, framework and language, with links to the chapter's page and to the whole guide's Markdown. Then the chapter's text, and a link to the next chapter's Markdown when there is one.
- **Guide overview:** the title, the hero description, the overview and the guide page's text. Then a list of translations, each linking its whole-guide Markdown, and the table of contents (chapter titles linking their Markdown, with descriptions) in React and English where the guide has them, else in its first translation, with a line telling the reader to change the language in a chapter's URL for another translation.
- **Whole guide:** the title, a quoted line naming the framework and language with links to the guide's page and its overview's Markdown, and the overview. Then every chapter of that translation in table-of-contents order, each under a `##` heading with its title and its description; the chapters' own headings move down one level.
- **`llms.txt`:** the site's title and description, then for each guide its overview's Markdown, its whole-guide Markdown in every translation, and its chapters' Markdown in React and English where the guide has them, else in its first translation.

Titles, descriptions, overviews and hero descriptions come from the frontmatter as plain text, as the pages show them: Markdown syntax in them is escaped.

Chapter and guide text is converted from the MDX:

- Markdown stays as written. Code fences keep their language and info string (`title="…"`, `packageManager="…"`), so every package-manager variant of a snippet is there, labelled.
- A `Callout` becomes a blockquote of its content, with its `title` as a bold first line. The title is inline Markdown, as on the page, and its links convert like links in the text. Its `action`, and the text a "Copy prompt" button copies, are left out.
- `Badges` becomes a line of the badges' text, separated by commas.
- Raw HTML with a Markdown equivalent becomes that Markdown (`p`, `a`, `img`, headings, lists, `code`, `pre`, `strong`/`b`, `em`/`i`, `br`, `hr`, tables). A `pre`, with or without a `code` inside, becomes a code block of its text exactly as written, with its line breaks and indentation, and with the language of a `language-…` class on the `code`. Other elements, such as `div`, `span`, `figure`, `details` and `summary`, are replaced by their content, and a `figcaption` becomes a paragraph.
- Left out: `Video`, `NewsletterForm`, `Todo`, `iframe`, `video` and comments. No JSX remains outside code.
- Root-relative links and images become absolute URLs on `https://storybook.js.org`, wherever the site is built; links to other sites, relative links and hashes are kept as written. Links to tutorial pages, root-relative or written as `https://storybook.js.org/tutorials/…` URLs, point at their Markdown, keeping any query and hash.
