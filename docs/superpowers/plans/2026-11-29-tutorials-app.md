# Tutorials App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve storybook.js.org/tutorials from a Next.js app in this monorepo, with MDX content, Tailwind styling and presentational components shared through `@repo/ui`.

**Architecture:** `apps/tutorials` holds routes, content loading, i18n, MDX wiring and page composition. Everything presentational lives in `@repo/ui`: the docs' `CodeSnippets`, the 404 screen and the media elements move there from `apps/frontpage`, and six new components are written there. Content is converted once from the Gatsby repository's Markdown and checked file by file against its source.

**Tech Stack:** Next 14 App Router, React 18, Tailwind 3, `next-mdx-remote/rsc`, rehype-pretty-code, zod, Vitest, Storybook 10.

**Spec:** `docs/superpowers/specs/2026-11-29-tutorials-app-design.md`

## Global Constraints

- Next 14 and React 18, the versions the other apps use.
- `@storybook/components-marketing`, `@storybook/design-system`, `@storybook/theming` and emotion are never dependencies of anything in this repo.
- Every existing page keeps its URL under `/tutorials`, with a trailing slash.
- Docs pages in `apps/frontpage` render and behave as before.
- A converted chapter's text equals its source's text, in every language.
- Classes in `packages/ui` use the `ui-` Tailwind prefix. Code moved there from `apps/frontpage` gets its classes prefixed.
- Component work in `packages/ui` uses the `storybook-ui` MCP server (port 6002); component work in `apps/frontpage` uses `storybook-frontpage` (port 6001).
- New components have light and dark styles.
- Comments and docs describe lasting behaviour, not how the migration was carried out.
- Commit on `claude/gifted-galileo-k22c1i` and push after each task.

## Review Focus

1. A snippet group that does not offer the reader's saved package manager shows its first snippet, not an error box. (Task 10)
2. A root-relative link with a hash or without a trailing slash resolves to the chapter, with the trailing slash added and the hash kept. (Task 10)
3. A fence with an unknown or missing language renders as plain text and does not fail the build. (Task 2)
4. A code block inside a right-to-left article renders left-to-right. (Task 1)
5. Invalid frontmatter fails the build with a message naming the file and the key. (Task 9)

## Before you start

- Run `npm ci` at the repository root, then `npm run build:ui`.
- The Gatsby source is a read-only checkout at `/home/user/chromaui/learnstorybook.com` (branch `project/ai-ready-ds-guide`, commit `dff446e`). If it is missing: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --branch project/ai-ready-ds-guide https://github.com/chromaui/learnstorybook.com /home/user/chromaui/learnstorybook.com`. Paths below starting with `SRC/` are relative to it.
- Start both Storybooks in the background so their MCP servers answer: `npm run storybook -w @repo/ui` and `npm run storybook -w frontpage`.
- Record the baseline: `npx turbo run lint typecheck`. Failures present before any change are not this plan's to fix.
- `apps/frontpage`'s build downloads the docs from GitHub. Where that download is unavailable, frontpage is verified by typecheck, lint, Vitest and its Storybook.
- Story tests run in Chromium through Vitest's browser mode. If the browser does not launch, point Playwright at the preinstalled one with an environment variable or local override; do not commit machine-specific configuration.

## File Structure

```
packages/utils/src/docs-cookies.ts            snippet preference cookie names
packages/ui/src/
  server.ts                                   entry for modules that need Node APIs (@repo/ui/server)
  mdx/copy-text.ts                            text a code block copies
  code-snippets/                              CodeSnippets (moved), highlight-code.ts
  not-found/                                  NotFound, PuzzlePieces (moved)
  mdx/components/video.tsx                    Video
  local-image/                                LocalImage, readImageSize
  user/  link-card/  chapter-list/  chapter-nav/
  guide/                                      GuideCard, GuideHero, theme-background.ts
apps/tutorials/
  app/                                        layout, index, [guide], chapter route, sitemap route, not-found
  components/index|guide|chapter|mdx/         page composition and MDX element overrides
  lib/site.ts  lib/base-path.ts               site constants, URL helpers
  lib/i18n/                                   locales, dictionaries
  lib/content/                                schema, index, translation status, drafts
  lib/mdx/                                    remark plugin, compile
  lib/metadata.ts  lib/sitemap.ts
  content/                                    MDX
  public/                                     assets
  README.md  MIGRATION-DECISIONS.md
```

---

### Task 1: Code block copy text and direction

**Files:**
- Create: `packages/ui/src/mdx/copy-text.ts`, `packages/ui/src/mdx/copy-text.test.ts`
- Modify: `packages/ui/src/mdx/options.ts`, `packages/ui/src/code-snippets-wrapper/wrapper.tsx`, `packages/ui/src/code-snippets-wrapper/wrapper.stories.tsx`, `packages/ui/vitest.config.ts`

**Interfaces:**
- Produces: `getCopyText(raw: string, language?: string | null): string`

- [ ] **Step 1: Add a `unit` project to `packages/ui/vitest.config.ts`**

Second entry in `projects`: `{ extends: true, test: { name: 'unit', environment: 'node', include: ['src/**/*.test.ts'] } }`.

- [ ] **Step 2: Write the failing tests in `copy-text.test.ts`**

```ts
test('leaves non-diff code unchanged', () => {
  expect(getCopyText('+ a\n- b\n', 'js')).toBe('+ a\n- b\n');
});
test('diff: omits removed lines and drops the + marker', () => {
  expect(getCopyText('const a = 1;\n-const b = 2;\n+const b = 3;\n', 'diff')).toBe(
    'const a = 1;\nconst b = 3;\n',
  );
});
test('diff: handles CRLF line endings', () => {
  expect(getCopyText('a\r\n-b\r\n+c\r\n', 'diff')).toBe('a\r\nc\r\n');
});
test('no language behaves like non-diff', () => {
  expect(getCopyText('-x', undefined)).toBe('-x');
});
```

- [ ] **Step 3: Run `cd packages/ui && npx vitest run --project unit`** — expected: FAIL, `getCopyText` not found.

- [ ] **Step 4: Implement `getCopyText` in `copy-text.ts`**

- [ ] **Step 5: Use it in `options.ts`**

In the first inline rehype plugin, the `code` child's `className` carries `language-<lang>` before rehype-pretty-code runs. Set `node.raw = getCopyText(codeEl.children[0].value, lang)`.

- [ ] **Step 6: Add `dir="ltr"` to the root element of `CodeSnippetsWrapper`, and a `RightToLeft` story**

The story decorates with `<div dir="rtl">` and its `play` asserts the wrapper root has `dir="ltr"`.

- [ ] **Step 7: Run `npx vitest run --project unit` and `npx vitest run --project storybook src/code-snippets-wrapper`** — expected: PASS.

- [ ] **Step 8: Commit** — `Copy the resulting file from diff code blocks`

---

### Task 2: `CodeSnippets` in `@repo/ui`

**Files:**
- Create: `packages/ui/src/code-snippets/` with `code-snippets.tsx`, `tabs.tsx`, `dropdown.tsx`, `utils/get-filters.ts`, `utils/get-active-content.ts`, `utils/get-tab-variants.ts`, `utils/get-tab-variants.test.ts`, `utils/transform-vue-tab-title.ts`, `mocked-data/*`, `code-snippets.stories.tsx`, `tabs.stories.tsx`, `dropdown.stories.tsx`, `highlight-code.ts`, `highlight-code.test.ts`
- Create: `packages/ui/src/server.ts`, `packages/utils/src/docs-cookies.ts`
- Modify: `packages/ui/package.json` (export `"./server": "./src/server.ts"`; dependencies `unified ^11.0.4`, `remark-parse ^11.0.0`, `remark-rehype ^11.1.0`, `rehype-stringify ^10.0.0`), `packages/ui/src/main.ts`, `packages/utils/src/main.ts`
- Modify: `apps/frontpage/components/docs/mdx/code-snippets/code-snippets.tsx`, `.../code-snippets.stories.tsx`, `.../utils/get-metadata.ts`, `apps/frontpage/app/docs/provider.tsx`, `apps/frontpage/constants.ts`
- Delete from `apps/frontpage/components/docs/mdx/code-snippets/`: every file recreated under `packages/ui/src/code-snippets/`

**Interfaces:**
- Produces, from `@repo/ui`:

```ts
export interface SnippetPreferences {
  renderer: string | null;
  language: string | null;
  packageManager: string | null;
  /** Remembered tab titles, most recent first */
  tabs: string[];
}
export interface CodeSnippetsViewProps {
  content: CodeSnippetsProps[] | null; // item type from @repo/utils
  preferences: SnippetPreferences;
  onLanguageChange: (id: string) => void;
  onPackageManagerChange: (id: string) => void;
  onTabChange: (id: string) => void;
  renderBottom?: (activeTab: string | null) => ReactNode;
  fallback?: ReactNode;
  copyEvent?: string;
  snippetPath?: string;
  variant?: 'default' | 'new-users';
}
export function CodeSnippets(props: CodeSnippetsViewProps): JSX.Element;
```

- Produces, from `@repo/ui/server`: `highlightCode(code: string, lang?: string): Promise<string>` (an HTML string)
- Produces, from `@repo/utils`: `cookieRenderId`, `cookieLanguageId`, `cookiePackageManagerId`, `cookieSnippetTabsId`, `cookieDismissalsId`, with the values now in `apps/frontpage/constants.ts`

- [ ] **Step 1: Write `highlight-code.test.ts`**

```ts
test('highlights a known language', async () => {
  expect(await highlightCode('const a = 1', 'js')).toContain('<pre');
});
test('renders an unknown language as plain text', async () => {
  const html = await highlightCode('hello world', 'not-a-language');
  expect(html).toContain('hello world');
});
test('renders a missing language as plain text', async () => {
  expect(await highlightCode('hello world')).toContain('hello world');
});
```

- [ ] **Step 2: Run `npx vitest run --project unit src/code-snippets`** — expected: FAIL, module not found.

- [ ] **Step 3: Implement `highlightCode` from the pipeline in frontpage's `get-metadata.ts`**

Same plugins and `rehypePrettyCodeOptions`. If rehype-pretty-code rejects an unknown language, retry with `text`.

- [ ] **Step 4: Move the component files and make `CodeSnippets` controlled**

`CodeSnippets` takes what `CodeSnippetsClient` reads from `useDocs()` as `preferences` and the three handlers, renders `renderBottom(activeTab)` in the wrapper's `bottom` slot, and renders `fallback` where the docs-specific error text is today. It keeps its own `activeTab` state and the initial-tab logic. It has no import from `apps/frontpage`, `next/navigation` or a docs version.

- [ ] **Step 5: Move the cookie names to `packages/utils/src/docs-cookies.ts`; import them from `@repo/utils` in `provider.tsx`**

- [ ] **Step 6: Reduce frontpage's `code-snippets.tsx` to a wrapper**

`CodeSnippetsClient` keeps its name and props. It reads `useDocs()`, applies the renderer coercion for `/docs/get-started/frameworks/*`, and passes `ActiveInfo` through `renderBottom` and the feedback-button error text through `fallback`. `get-metadata.ts` calls `highlightCode`.

- [ ] **Step 7: Split the stories**

`CSFNextInfo`, `CSFNextInfoDismissed`, `CSF3Info`, `CSF3InfoBefore11` and `CSF3InfoDismissed` stay in frontpage against `CodeSnippetsClient`. Every other story moves to `packages/ui`, with its args mapped onto `preferences`. Add a `PackageManagerOnly` story whose content is three `sh` items for `npm`, `pnpm` and `yarn` with no `renderer` and no `tabTitle`; its `play` asserts the npm code is shown, a dropdown labelled `npm` exists and no tab buttons exist.

- [ ] **Step 8: Run**

`cd packages/ui && npx vitest run`; `cd apps/frontpage && npx tsc --noEmit && npx next lint && npx vitest run components/docs/mdx/code-snippets`. Expected: PASS.

- [ ] **Step 9: Compare a docs page with snippets in the frontpage Storybook or dev server before and after** — tabs, dropdowns, CSF banners and copy behave the same.

- [ ] **Step 10: Commit** — `Move CodeSnippets to the UI package`

---

### Task 3: 404 screen in `@repo/ui`

**Files:**
- Create: `packages/ui/src/not-found/index.tsx`, `index.stories.tsx`, `puzzle-pieces.tsx`, `puzzle-pieces.stories.tsx`, `search-illustration.tsx`
- Modify: `packages/ui/package.json` (`framer-motion ^11.3.2`), `packages/ui/src/main.ts`, `apps/frontpage/app/not-found.tsx`
- Delete: `apps/frontpage/components/puzzle-pieces.tsx`, `puzzle-pieces.stories.tsx`, and `components/icons/search.tsx` if nothing else imports it

**Interfaces:**
- Produces: `NotFound(props: { algoliaApiKey: string }): JSX.Element` — the screen body, without `Header` or `Footer`

- [ ] **Step 1: Write `index.stories.tsx`** — `play` asserts a heading "404", the "Search the docs" heading, and the Discord and GitHub links with the hrefs now in `apps/frontpage/app/not-found.tsx`.
- [ ] **Step 2: Run `npx vitest run --project storybook src/not-found`** — expected: FAIL.
- [ ] **Step 3: Move the body of `app/not-found.tsx`, `PuzzlePieces` and the search illustration; prefix classes; export `NotFound`**
- [ ] **Step 4: Make frontpage's `app/not-found.tsx` render `Header`, `NotFound`, `Footer`**
- [ ] **Step 5: Run the story test and `cd apps/frontpage && npx tsc --noEmit`** — expected: PASS.
- [ ] **Step 6: Commit** — `Move the 404 screen to the UI package`

---

### Task 4: Media elements in `@repo/ui`

**Files:**
- Create: `packages/ui/src/mdx/components/video.tsx`, `video.stories.tsx`, `packages/ui/src/local-image/index.tsx`, `read-image-size.ts`, `read-image-size.test.ts`, `__fixtures__/2x3.png`
- Modify: `packages/ui/package.json` (`image-size ^1.1.1`), `packages/ui/src/main.ts`, `packages/ui/src/server.ts`, `apps/frontpage/components/docs/mdx/img.tsx`, `apps/frontpage/components/docs/mdx/video.tsx`

**Interfaces:**
- Produces, from `@repo/ui`: `Video(props: { src: string; className?: string }): JSX.Element` — `<video autoPlay loop muted playsInline>` with one `video/mp4` source
- Produces, from `@repo/ui/server`:
  - `readImageSize(filePath: string): { width: number; height: number } | null`
  - `LocalImage(props: { src: string; filePath: string; alt?: string; className?: string }): JSX.Element | null` — `next/image` with the file's dimensions; `null` when the file is missing or unreadable

- [ ] **Step 1: Write `read-image-size.test.ts`**

```ts
test('reads the dimensions of a file', () => {
  expect(readImageSize(fixture('2x3.png'))).toEqual({ width: 2, height: 3 });
});
test('returns null for a missing file', () => {
  expect(readImageSize(fixture('missing.png'))).toBeNull();
});
```

- [ ] **Step 2: Run `npx vitest run --project unit src/local-image`** — expected: FAIL.
- [ ] **Step 3: Implement `readImageSize`, `LocalImage` and `Video`; add a `Video` story**
- [ ] **Step 4: Make frontpage's `Img` and `Video` resolve their versioned paths as today and delegate rendering**
- [ ] **Step 5: Run `npx vitest run` in `packages/ui` and `npx tsc --noEmit` in `apps/frontpage`** — expected: PASS.
- [ ] **Step 6: Commit** — `Share image and video elements through the UI package`

---

### Task 5: `User`, `LinkCard`, `ChapterList`, `ChapterNav`

**Files:**
- Create: `packages/ui/src/user/index.tsx`, `packages/ui/src/link-card/index.tsx`, `packages/ui/src/chapter-list/index.tsx`, `packages/ui/src/chapter-nav/index.tsx`, and an `index.stories.tsx` beside each
- Modify: `packages/ui/src/main.ts`

**Interfaces:**
- Produces:

```ts
export interface UserProps { src: string; name: string; detail?: string; className?: string }
export interface LinkCardProps {
  href: string;
  title?: string;
  description: ReactNode;
  icon?: ReactNode;
  /** Label of a button rendered at the end of the card */
  action?: string;
  className?: string;
}
export interface ChapterEntry { href: string; title: string; description?: string }
export interface ChapterListProps { entries: ChapterEntry[]; className?: string }
export interface ChapterNavProps {
  label: string;
  entries: ChapterEntry[];
  /** `href` of the current chapter */
  activeHref: string;
  className?: string;
}
```

Internal `href`s render through `next/link`; `http` ones through an anchor with `target="_blank" rel="noopener"`.

Visual references: `SRC/src/components/composite/User.js`, `basics/BoxLink.js`, `composite/ShadowBoxCTA.js`, `screens/GuideScreen/TableOfContents.js`, `screens/ChapterScreen/TableOfContents.js` and `Sidebar.js`.

- [ ] **Step 1: Write the stories with `play` assertions**
  - `User`: the image has `alt` equal to the name; name and detail are shown.
  - `LinkCard`: the card is one link with the given `href`; with `action`, a button with that label is shown; an `http` href opens in a new tab.
  - `ChapterList`: an ordered list with one item per entry, each linking to its `href`, titles and descriptions shown.
  - `ChapterNav`: a `nav` named by `label`; the entry matching `activeHref` has `aria-current="page"` and no other has it.
- [ ] **Step 2: Run `npx vitest run --project storybook src/user src/link-card src/chapter-list src/chapter-nav`** — expected: FAIL.
- [ ] **Step 3: Implement the four components, checking each in the `storybook-ui` Storybook in light and dark themes**
- [ ] **Step 4: Run the story tests** — expected: PASS.
- [ ] **Step 5: Commit** — `Add chapter list, chapter nav, link card and user components`

---

### Task 6: `GuideCard`, `GuideHero`, theme background

**Files:**
- Create: `packages/ui/src/guide/theme-background.ts`, `theme-background.test.ts`, `guide-card.tsx`, `guide-card.stories.tsx`, `guide-hero.tsx`, `guide-hero.stories.tsx`
- Modify: `packages/ui/src/main.ts`, `packages/ui/src/styles.css` (the `float` keyframes)

**Interfaces:**
- Produces:

```ts
export const guideGradients: { sunrise: string; aiAurora: string }; // values from SRC/src/styles/gradients.js
export function getThemeBackground(args: { themeColor: string; themeGradientName?: string | null }): string;
export interface GuideCardProps {
  href: string; title: string; description: string;
  chapterCount?: number; imageSrc?: string;
  themeColor: string; themeGradientName?: string | null; isNew?: boolean;
}
export interface GuideHeroProps {
  title: string; description?: string;
  ctaHref?: string; ctaLabel?: string;
  imageSrc?: string; imageAnimation?: 'float' | null;
  themeColor: string; themeGradientName?: string | null;
  languages: { name: string; href: string }[];
  stats: { label: string; value: string | number }[];
}
```

`imageSrc` is used as given; callers apply the base path.

Visual references: `SRC/src/components/screens/IndexScreen/Guide.js`, `GuideScreen/Hero.js`, `basics/Stat.js`, `styles/animations.js`.

- [ ] **Step 1: Write `theme-background.test.ts`**

```ts
test('uses the named gradient', () => {
  expect(getThemeBackground({ themeColor: '#EA580C', themeGradientName: 'sunrise' })).toBe(guideGradients.sunrise);
});
test('falls back to the colour for an unknown name', () => {
  expect(getThemeBackground({ themeColor: '#6F2CAC', themeGradientName: 'nope' })).toBe('#6F2CAC');
});
test('uses the colour when no gradient is named', () => {
  expect(getThemeBackground({ themeColor: '#6F2CAC' })).toBe('#6F2CAC');
});
```

- [ ] **Step 2: Write the stories with `play` assertions**
  - `GuideCard`: one link to `href`; "9 Chapters" for `chapterCount: 9` and "1 Chapter" for 1; "New" only when `isNew`; stories for a colour and for each gradient.
  - `GuideHero`: an `h1` with the title; the call to action links to `ctaHref`; one link per language; a single stat reads on one line ("9 Chapters"); no language row when `languages` is empty.
- [ ] **Step 3: Run `npx vitest run src/guide`** — expected: FAIL.
- [ ] **Step 4: Implement, checking in the `storybook-ui` Storybook in light and dark themes that white text holds on every background**
- [ ] **Step 5: Run `npx vitest run src/guide`** — expected: PASS.
- [ ] **Step 6: Commit** — `Add guide card and guide hero components`

---

### Task 7: App shell

**Files:**
- Create in `apps/tutorials`: `package.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `.eslintrc.js`, `.gitignore`, `vitest.config.ts`, `app/layout.tsx`, `app/providers.tsx`, `app/globals.css`, `app/icon.svg`, `app/not-found.tsx`, `app/page.tsx`, `components/index/pitch.tsx`, `lib/site.ts`, `lib/base-path.ts`, `lib/base-path.test.ts`
- Modify: root `package.json` (`"build:tutorials": "turbo run build --filter=tutorials"`)

**Interfaces:**
- Produces:

```ts
// lib/site.ts
export const site: {
  title: 'Storybook Tutorials';
  description: string;            // siteMetadata.description in SRC/gatsby-config.js
  origin: 'https://storybook.js.org';
  basePath: '/tutorials';
  repoUrl: 'https://github.com/storybookjs/web';
  repoBranch: 'main';
  contentPath: 'apps/tutorials/content';
};
// lib/base-path.ts
export function withBasePath(path: string): string; // root-relative paths gain '/tutorials'; others unchanged
export function absoluteUrl(path: string): string;  // 'https://storybook.js.org/tutorials' + path
```

Everything not listed mirrors `apps/addon-catalog`: package name `tutorials`, scripts `dev` (`next dev --port 3002`), `build`, `start`, `lint`, `typecheck`, `test` (`vitest run`); layout with the Nunito Sans variable, `Header`, `Footer`, `Providers`, Google Analytics; `app/icon.svg` copied from it. `vitest.config.ts` is one Node project including `**/*.test.ts(x)`.

`next.config.mjs`: `basePath: '/tutorials'`, `trailingSlash: true`, `images.unoptimized: true`, `transpilePackages: ['@repo/ui', '@repo/utils']`, wrapped in `withPlausibleProxy()`. Redirects: `/` to `/tutorials/` with `basePath: false`, temporary; `/create-an-addon` to `https://storybook.js.org/docs/addons/writing-addons`, permanent.

Root metadata: `metadataBase` is `site.origin`; title template `%s | Storybook Tutorials`, default `Storybook Tutorials`; `verification.google` is `YjriYM9U-aWxhu_dv3PWfCFQ3JNkb7ndk7r_mUlCKAY`; Open Graph and Twitter `summary_large_image` with `absoluteUrl('/opengraph-cover.jpg')`.

`app/page.tsx` renders `SubHeader` tabs (`Documentation` to `https://storybook.js.org/docs`, `Tutorials` active) and `Pitch` (heading "Tutorials", text "Free in-depth guides with code samples. Made for professional frontend developers."). `app/not-found.tsx` renders `NotFound`.

- [ ] **Step 1: Write `base-path.test.ts`**

```ts
test('prefixes a root-relative path', () => {
  expect(withBasePath('/intro-to-storybook/a.png')).toBe('/tutorials/intro-to-storybook/a.png');
});
test('leaves a prefixed path alone', () => {
  expect(withBasePath('/tutorials/a.png')).toBe('/tutorials/a.png');
});
test('leaves absolute URLs, hashes and relative paths alone', () => {
  expect(withBasePath('https://x.dev/a')).toBe('https://x.dev/a');
  expect(withBasePath('#top')).toBe('#top');
  expect(withBasePath('a.png')).toBe('a.png');
});
test('builds absolute URLs', () => {
  expect(absoluteUrl('/intro-to-storybook/')).toBe('https://storybook.js.org/tutorials/intro-to-storybook/');
});
```

- [ ] **Step 2: Run `cd apps/tutorials && npx vitest run`** — expected: FAIL.
- [ ] **Step 3: Create the app files and run `npm install` at the root**
- [ ] **Step 4: Run `npx vitest run && npx tsc --noEmit && npx next lint && npx next build`** — expected: PASS.
- [ ] **Step 5: Run `npx next start -p 3002` and check with `curl -sI`**
  - `http://localhost:3002/tutorials/` is 200
  - `http://localhost:3002/` redirects to `/tutorials/`
  - `http://localhost:3002/tutorials/create-an-addon` redirects to the docs URL
  - `http://localhost:3002/tutorials/nope/` is 404
- [ ] **Step 6: Commit** — `Scaffold the tutorials app`

---

### Task 8: i18n module

**Files:**
- Create: `apps/tutorials/lib/i18n/locales.ts`, `dictionaries/en.ts` and one file per other locale, `get-dictionary.ts`, `i18n.test.ts`

**Interfaces:**
- Produces:

```ts
export const locales: readonly ['en','es','pt','ja','ko','zh-CN','zh-TW','it','fr','nl','de','ar'];
export type Locale = (typeof locales)[number];
export function isLocale(value: string): value is Locale;
export function getLocaleName(locale: Locale): string;          // names from SRC/src/lib/getLanguageName.js
export function getLocaleDirection(locale: Locale): 'ltr' | 'rtl'; // 'rtl' for 'ar' only
export interface Dictionary {
  translationOutdated: string;      // 'guidenotupdated' in SRC/src/lib/locales
  translationOutdatedLink: string;  // 'pullrequestmessage'
  chapters: string;                 // "Chapters"
  nextChapter: string;              // "Next chapter"
  editOnGithub: string;             // "Edit on GitHub – PRs welcome!"
  helpTranslate: string;            // "Help us translate"
  codeInSync: string;               // "Keep your code in sync with this chapter. View {commit} on GitHub."
  shareOnTwitter: string;           // "Is this free guide helping you? Tweet to give kudos and help other devs find it."
}
export function getDictionary(locale: Locale): Dictionary;
```

Non-English dictionaries are `Partial<Dictionary>` holding the two notice strings from `SRC/src/lib/locales/<code>.js`. The Korean strings come from `kr.js` and are stored as `ko`.

- [ ] **Step 1: Write `i18n.test.ts`**

```ts
test('every locale has a name', () => {
  for (const l of locales) expect(getLocaleName(l)).not.toBe('');
});
test('Arabic is right-to-left, others are not', () => {
  expect(getLocaleDirection('ar')).toBe('rtl');
  expect(getLocaleDirection('ja')).toBe('ltr');
});
test('rejects unknown locales', () => {
  expect(isLocale('xx')).toBe(false);
});
test('Korean chapters get the Korean notice', () => {
  expect(getDictionary('ko').translationOutdated).not.toBe(getDictionary('en').translationOutdated);
});
test('missing keys fall back to English', () => {
  expect(getDictionary('ja').nextChapter).toBe(getDictionary('en').nextChapter);
});
```

- [ ] **Step 2: Run `npx vitest run lib/i18n`** — expected: FAIL.
- [ ] **Step 3: Implement**
- [ ] **Step 4: Run `npx vitest run lib/i18n`** — expected: PASS.
- [ ] **Step 5: Commit** — `Add locales and dictionaries to the tutorials app`

---

### Task 9: Content module

**Files:**
- Create: `apps/tutorials/lib/content/schema.ts`, `index.ts`, `translation-status.ts`, `drafts.ts`, `content.test.ts`, `__fixtures__/content/**`
- Modify: `apps/tutorials/package.json` (`gray-matter ^4.0.3`, `zod ^3.23.8`)

**Interfaces:**
- Consumes: `Locale`, `isLocale` (Task 8); `site`, `withBasePath` (Task 7)
- Produces:

```ts
// schema.ts — zod schemas for the fields in the spec's Current state table, plus `draft?: boolean` on guides
export type GuideFrontmatter; export type ChapterFrontmatter; // title and description required on both
// index.ts
export interface ChapterRef { guide: string; framework: string; language: Locale; chapter: string }
export interface Chapter extends ChapterRef {
  /** Path under the base path, e.g. '/intro-to-storybook/react/en/get-started/' */
  href: string;
  frontmatter: ChapterFrontmatter;
  body: string;          // MDX without frontmatter
  filePath: string;      // relative to the content root
}
export interface Guide { slug: string; href: string; frontmatter: GuideFrontmatter; body: string; filePath: string }
export interface ContentIndex { guides: Guide[]; chapters: Chapter[] }
export function loadContent(rootDir?: string): ContentIndex;   // default: <cwd>/content; memoised per rootDir
export function getGuides(index: ContentIndex, opts: { includeDrafts: boolean }): Guide[]; // by `order`
export function getGuide(index: ContentIndex, slug: string): Guide | undefined;
export function getChapters(index: ContentIndex, opts: { includeDrafts: boolean }): Chapter[];
export function getChapter(index: ContentIndex, ref: ChapterRef): Chapter | undefined;
export function getTocEntries(index: ContentIndex, ref: Omit<ChapterRef, 'chapter'>): Chapter[];
export function getNextChapter(index: ContentIndex, ref: ChapterRef): Chapter | null;
export function getFrameworks(index: ContentIndex, guide: string): string[];   // react, react-native, vue, angular, svelte, then others alphabetically
export function getLanguages(index: ContentIndex, guide: string): Locale[];    // sorted by code
export function getCounterpart(index: ContentIndex, ref: ChapterRef, target: { framework?: string; language?: Locale }): Chapter;
export function getGuideLanguageLinks(index: ContentIndex, guide: string): { language: Locale; href: string }[]; // sorted by code
export function getDefaultChapterCount(index: ContentIndex, guide: string): number; // chapter files in <guide>/react/en
// translation-status.ts
export const storybookVersion: number;  // 10
export const tutorialStatus: Record<string, Record<string, Partial<Record<Locale, number>>>>; // SRC/gatsby-config.js
export function isTranslationUpToDate(ref: Omit<ChapterRef, 'chapter'>): boolean | undefined;
// drafts.ts
export function showDrafts(): boolean; // false only when process.env.CONTEXT === 'production'
```

`getCounterpart` follows `SRC/src/lib/getChapterInOtherLanguage.js`: the same chapter in the target, else the first `toc` chapter the target has, else the first English chapter of the target framework. `getGuideLanguageLinks` follows `SRC/src/lib/getGuideLanguageLinks.js`.

- [ ] **Step 1: Build the fixture tree**

`__fixtures__/content`: guide `alpha` (`order: 2`, `toc: ['one','two','three']`) with `react/en/{one,two,three,extra}.mdx`, `react/es/{one,three}.mdx`, `vue/en/{one}.mdx`, `vue/fr/{two}.mdx`; guide `beta` (`order: 1`, `draft: true`) with `react/en/one.mdx`. A second root `__fixtures__/invalid` holds a chapter whose frontmatter has `titel:` instead of `title:`.

- [ ] **Step 2: Write `content.test.ts`**

```ts
test('guides are ordered and drafts are optional', () => {
  expect(getGuides(index, { includeDrafts: true }).map((g) => g.slug)).toEqual(['beta', 'alpha']);
  expect(getGuides(index, { includeDrafts: false }).map((g) => g.slug)).toEqual(['alpha']);
});
test('chapters of draft guides are excluded with them', () => {
  expect(getChapters(index, { includeDrafts: false }).every((c) => c.guide === 'alpha')).toBe(true);
});
test('toc order, skipping chapters a translation lacks', () => {
  expect(getTocEntries(index, { guide: 'alpha', framework: 'react', language: 'es' }).map((c) => c.chapter)).toEqual(['one', 'three']);
});
test('a file outside toc is a page but is not listed', () => {
  expect(getChapter(index, { guide: 'alpha', framework: 'react', language: 'en', chapter: 'extra' })).toBeDefined();
  expect(getTocEntries(index, { guide: 'alpha', framework: 'react', language: 'en' }).map((c) => c.chapter)).toEqual(['one', 'two', 'three']);
});
test('href has the trailing slash', () => {
  expect(getChapter(index, enOne)!.href).toBe('/alpha/react/en/one/');
});
test('next chapter follows toc and ends with null', () => {
  expect(getNextChapter(index, esOne)!.chapter).toBe('three');
  expect(getNextChapter(index, esThree)).toBeNull();
});
test('counterpart: same chapter when it exists', () => {
  expect(getCounterpart(index, enOne, { language: 'es' }).href).toBe('/alpha/react/es/one/');
});
test('counterpart: first chapter of the translation when the chapter is missing', () => {
  expect(getCounterpart(index, enTwo, { language: 'es' }).href).toBe('/alpha/react/es/one/');
});
test('counterpart: English first chapter when the framework lacks the language', () => {
  expect(getCounterpart(index, esOne, { framework: 'vue' }).href).toBe('/alpha/vue/en/one/');
});
test('language links prefer the first chapter in React', () => {
  expect(getGuideLanguageLinks(index, 'alpha')).toEqual([
    { language: 'en', href: '/alpha/react/en/one/' },
    { language: 'es', href: '/alpha/react/es/one/' },
    { language: 'fr', href: '/alpha/vue/fr/two/' },
  ]);
});
test('default chapter count is the React English files', () => {
  expect(getDefaultChapterCount(index, 'alpha')).toBe(4);
});
test('translation status', () => {
  expect(isTranslationUpToDate({ guide: 'intro-to-storybook', framework: 'react', language: 'en' })).toBe(true);
  expect(isTranslationUpToDate({ guide: 'intro-to-storybook', framework: 'react', language: 'de' })).toBe(false);
  expect(isTranslationUpToDate({ guide: 'nope', framework: 'react', language: 'en' })).toBeUndefined();
});
test('invalid frontmatter names the file and the key', () => {
  expect(() => loadContent(invalidRoot)).toThrow(/alpha\/react\/en\/one\.mdx.*title/s);
});
test('an unknown language directory is rejected', () => { /* a `xx` directory throws naming it */ });
```

- [ ] **Step 3: Run `npx vitest run lib/content`** — expected: FAIL.
- [ ] **Step 4: Implement**
- [ ] **Step 5: Run `npx vitest run lib/content`** — expected: PASS.
- [ ] **Step 6: Commit** — `Add the tutorials content module`

---

### Task 10: MDX pipeline

**Files:**
- Create in `apps/tutorials`: `lib/mdx/remark-snippet-groups.ts`, `remark-snippet-groups.test.ts`, `lib/mdx/resolve-href.ts`, `resolve-href.test.ts`, `lib/mdx/compile.tsx`, `compile.test.tsx`, `components/mdx/a.tsx`, `img.tsx`, `video.tsx`, `badges.tsx`, `todo.tsx`, `code-snippets.tsx`, `code-snippets-client.tsx`, `pick-package-manager.ts`, `pick-package-manager.test.ts`, `components/snippet-preferences.tsx`
- Modify: `apps/tutorials/package.json` (`next-mdx-remote ^5.0.0`, `cookies-next ^4.1.1`, `unist-util-visit ^5.0.0`), `apps/tutorials/app/layout.tsx` (mount `SnippetPreferencesProvider`), `apps/tutorials/app/globals.css` (the Shiki light and dark rules from `apps/frontpage/app/globals.css`)

**Interfaces:**
- Consumes: `CodeSnippets`, `SnippetPreferences`, `mdxComponents`, `MDXRemoteOptions`, `Callout`, `NewsletterForm`, `Pill`, `Video` from `@repo/ui`; `highlightCode`, `LocalImage` from `@repo/ui/server`; `cookiePackageManagerId` from `@repo/utils`; `withBasePath` (Task 7); `showDrafts` (Task 9)
- Produces:

```ts
// remark-snippet-groups.ts
export interface SnippetBlock { lang: string | null; value: string; packageManager: string }
export function remarkSnippetGroups(): (tree: Root) => void;
// resolve-href.ts
export function resolveHref(href: string): { href: string; internal: boolean };
// pick-package-manager.ts
export function pickPackageManager(offered: string[], preferred: string | null): string | null;
// compile.tsx
export function compileTutorialMdx(source: string): Promise<ReactElement>; // source without frontmatter
```

`remarkSnippetGroups` replaces each run of adjacent `code` nodes whose meta has `packageManager="…"` with one `mdxJsxFlowElement` named `CodeSnippets` whose `blocks` attribute is the JSON of `SnippetBlock[]`. Fences without that meta are untouched. A different meta key ends a run.

`components/mdx/code-snippets.tsx` is a server component: it parses `blocks`, calls `highlightCode` for each, and renders `code-snippets-client.tsx` with `CodeSnippetsProps[]` items (`language`, `packageManager`, `raw`, `content`). The client component reads the saved package manager from `SnippetPreferencesProvider` (cookie `cookiePackageManagerId`, read after mount as `DocsProvider` does) and renders `CodeSnippets` with `preferences.packageManager` set to `pickPackageManager(offered, saved)`.

`resolveHref`: a root-relative href that is not a file (no extension) is internal and gets a trailing slash before any `#` or `?`; everything else is returned unchanged with `internal: false`. `a.tsx` renders internal links with `next/link` and others with `mdxComponents.a`. `img.tsx` renders `LocalImage` with `src={withBasePath(src)}` and `filePath` under `<cwd>/public`. `video.tsx` renders `Video` with the base path applied. `Badges` is a flex row; `Badge` is a `Pill noHover` whose `img` child gets the base path. `Todo` renders its children in a warning `Callout` when `showDrafts()`, else nothing.

`compileTutorialMdx` calls `compileMDX` with `MDXRemoteOptions` plus `remarkSnippetGroups` in `remarkPlugins` and `parseFrontmatter: false`, and the components `{ ...mdxComponents, a, img, Video, Callout, CodeSnippets, NewsletterForm, Badges, Badge, Todo }`.

- [ ] **Step 1: Write the tests**

```ts
// remark-snippet-groups.test.ts — cases from SRC/plugins/gatsby-remark-code-tabs/index.test.js
test('groups adjacent fences with packageManager meta into one CodeSnippets element', ...); // blocks: npm, pnpm, yarn in order
test('leaves fences without the meta alone', ...);
test('a paragraph between fences starts a new group', ...);
test('keeps a title on an ungrouped fence', ...); // ```js title="a.js" stays a code node with that meta

// resolve-href.test.ts
test('adds the trailing slash and keeps the hash', () => {
  expect(resolveHref('/intro-to-storybook/react/en/get-started#setup')).toEqual({ href: '/intro-to-storybook/react/en/get-started/#setup', internal: true });
});
test('keeps an existing trailing slash', () => {
  expect(resolveHref('/intro-to-storybook/react/en/get-started/')).toEqual({ href: '/intro-to-storybook/react/en/get-started/', internal: true });
});
test('files, external links and hashes are not internal', () => {
  expect(resolveHref('/intro-to-storybook/a.png').internal).toBe(false);
  expect(resolveHref('https://storybook.js.org/docs').internal).toBe(false);
  expect(resolveHref('#top')).toEqual({ href: '#top', internal: false });
});

// pick-package-manager.test.ts
test('keeps a preference the group offers', () => { expect(pickPackageManager(['npm','pnpm','yarn'], 'yarn')).toBe('yarn'); });
test('falls back to no filter when the group lacks it', () => { expect(pickPackageManager(['npm','yarn'], 'pnpm')).toBeNull(); });
test('no saved preference means no filter', () => { expect(pickPackageManager(['npm'], null)).toBeNull(); });

// compile.test.tsx
test('compiles a title fence, a diff fence, a Callout and a Video', async () => {
  await expect(compileTutorialMdx(fixture)).resolves.toBeDefined();
});
test('compiles a fence with an unknown language', async () => {
  await expect(compileTutorialMdx('```not-a-language\nx\n```')).resolves.toBeDefined();
});
test('a title with brackets and spaces compiles', async () => {
  await expect(compileTutorialMdx('```tsx title="src/app/[id]/my page.tsx"\nx\n```')).resolves.toBeDefined();
});
```

- [ ] **Step 2: Run `npx vitest run lib/mdx components/mdx`** — expected: FAIL.
- [ ] **Step 3: Implement the plugin, helpers, overrides and `compileTutorialMdx`**

If rehype-pretty-code rejects an unknown fence language inside `compileMDX`, add a remark step in `compile.tsx` that rewrites languages Shiki does not bundle to `text`.

- [ ] **Step 4: Run `npx vitest run && npx tsc --noEmit && npx next lint`** — expected: PASS.
- [ ] **Step 5: Commit** — `Add the tutorials MDX pipeline`

---

### Task 11: Content and assets

**Files:**
- Create: `apps/tutorials/content/**` (323 `.mdx` files), `apps/tutorials/public/**`, `apps/tutorials/content.test.ts`
- Not committed: the conversion and check scripts, kept in the session scratchpad with their own `package.json`

**Interfaces:**
- Consumes: `loadContent`, `getGuides`, `getChapters`, `isTranslationUpToDate` (Task 9); `compileTutorialMdx`, `resolveHref` (Task 10)

- [ ] **Step 1: Copy the assets**

`rsync -a --exclude _redirects SRC/static/ apps/tutorials/public/`. Then remove files no content, component or metadata references.

- [ ] **Step 2: Write the conversion script**

It parses each `SRC/content/**/*.md` with remark, applies every row of the spec's "Converting Markdown to MDX" table on the syntax tree (raw HTML through an HTML parser, not regular expressions), and writes the same relative path under `apps/tutorials/content` with an `.mdx` extension. Frontmatter is copied as text, not re-serialised, so comments and formatting survive. The two exceptions are the `descrição` key and `draft: true` added to `content/ai-ready-design-systems/index.mdx`.

- [ ] **Step 3: Write the differential check script**

```
for each source file:
  A = visible text of: Markdown → remark-parse, remark-gfm → remark-rehype (dangerous HTML allowed) → rehype-raw
  B = visible text of: the MDX → @mdx-js/mdx evaluate with remark-gfm and remarkSnippetGroups,
      rendered with plain stand-ins (Callout, Badges, Badge, Todo → div; CodeSnippets → one pre per block;
      Video, NewsletterForm → nothing) → rehype-parse
  drop from A the text inside iframes; collapse whitespace in both
  report the file and the first differing 80 characters when A !== B
exit non-zero if any file differs
```

- [ ] **Step 4: Run the conversion, then the check, until the check reports no differences for all 323 files**

Fix the converter, not individual output files, unless a source file is itself malformed.

- [ ] **Step 5: Write `apps/tutorials/content.test.ts`**

```ts
test('there are 4 guides and 319 chapters', ...);
test.each(allFiles)('%s compiles', async (file) => { await expect(compileTutorialMdx(body(file))).resolves.toBeDefined(); });
test('asset references in published guides resolve to files in public/', ...); // root-relative src/href with a file extension, in Markdown images, <img>, <Video>, <Badge>
test('missing assets in draft guides are reported, not failures', ...);         // console.warn lists them; droppy.png is the known one
test('links to tutorial pages resolve to a guide or chapter', ...);              // every internal resolveHref target
test('every framework and language directory has a translation-status entry', ...);
test('every toc entry exists in at least one framework and language of its guide', ...);
test('frontmatter cover, thumbnail and Open Graph images exist', ...);           // coverImagePath, thumbImagePath, /<guide>/opengraph-cover.jpg
```

- [ ] **Step 6: Run `npx vitest run content.test.ts`** — expected: PASS.
- [ ] **Step 7: Commit in two commits** — `Add the tutorials assets`, then `Add the tutorials content as MDX`. The second message names the source repository and commit `dff446e`.

---

### Task 12: Index and guide pages

**Files:**
- Create in `apps/tutorials`: `components/index/guides.tsx`, `logos.tsx`, `testimonials.tsx`, `community.tsx`, `components/guide/contributors.tsx`, `app/[guide]/page.tsx`, `lib/metadata.ts`, `lib/metadata.test.ts`
- Modify: `apps/tutorials/app/page.tsx`

**Interfaces:**
- Consumes: Tasks 5 to 10; `GuideCard`, `GuideHero`, `ChapterList`, `User`, `SubHeader`, `Container` from `@repo/ui`
- Produces: `guideMetadata(guide: Guide): Metadata` in `lib/metadata.ts`

Index, in order: `SubHeader` tabs, `Pitch`, a `GuideCard` per `getGuides(index, { includeDrafts: showDrafts() })` (`imageSrc` is `withBasePath(thumbImagePath)`, `chapterCount` is `getDefaultChapterCount`), the logo row, the testimonials, the community avatars. Logos, testimonial text and people, and the community copy are those in `SRC/src/components/screens/IndexScreen/{index,SocialValidation,Community}.js`. `community.tsx` is a client component fetching `https://api.github.com/repos/chromaui/learnstorybook.com/contributors`, cached in `sessionStorage` under `lsbGithubContributors`, rendering nothing extra on error.

Guide page: `generateStaticParams` from the same guide list, `dynamicParams = false`. `SubHeader` back link "Back to tutorials" to `/`. `GuideHero` with `ctaHref` the first React English `toc` chapter and `ctaLabel` "Get started", `languages` from `getGuideLanguageLinks` named with `getLocaleName`, `stats` of `contributorCount` ("Contributors") when set and the React English `toc` length ("Chapters"). Then "Overview" with the `overview` text and `ChapterList` of the React English `toc`, beside the compiled guide body and `Contributors` ("Author" or "Authors", and "Reviewed by" when there are contributors).

`guideMetadata`: `title` is the guide title, `description` its `description`, canonical `absoluteUrl(guide.href)`, Open Graph and Twitter image `absoluteUrl('/<slug>/opengraph-cover.jpg')`.

- [ ] **Step 1: Write `metadata.test.ts` for `guideMetadata`**

```ts
test('guide metadata', () => {
  const m = guideMetadata(getGuide(fixtureIndex, 'alpha')!);
  expect(m.alternates?.canonical).toBe('https://storybook.js.org/tutorials/alpha/');
  expect(m.openGraph?.images).toEqual(['https://storybook.js.org/tutorials/alpha/opengraph-cover.jpg']);
});
```

- [ ] **Step 2: Run `npx vitest run lib/metadata.test.ts`** — expected: FAIL.
- [ ] **Step 3: Implement the pages and `guideMetadata`**
- [ ] **Step 4: Run `npx vitest run && npx tsc --noEmit && npx next lint && npx next build`** — expected: PASS; the build lists `/` and four `/[guide]` pages.
- [ ] **Step 5: Run `CONTEXT=production npx next build`** — expected: three `/[guide]` pages; the AI guide is absent.
- [ ] **Step 6: Open `/tutorials/` and `/tutorials/intro-to-storybook/` in a browser, light and dark** — every image loads, the hero background matches the guide's theme, language links go to existing chapters.
- [ ] **Step 7: Commit** — `Add the tutorials index and guide pages`

---

### Task 13: Chapter page, metadata and sitemap

**Files:**
- Create in `apps/tutorials`: `app/[guide]/[framework]/[language]/[chapter]/page.tsx`, `components/chapter/framework-selector.tsx`, `language-selector.tsx`, `translation-notice.tsx`, `chapter-links.tsx`, `edit-link.tsx`, `lib/frameworks.ts`, `lib/sitemap.ts`, `lib/sitemap.test.ts`, `app/sitemap/sitemap-0.xml/route.ts`
- Modify: `apps/tutorials/lib/metadata.ts`, `lib/metadata.test.ts`

**Interfaces:**
- Consumes: Tasks 5 to 11; `ChapterNav`, `LinkCard`, `SubHeader`, `DropdownMenu`, `Callout` from `@repo/ui`
- Produces:

```ts
// lib/metadata.ts
export function chapterMetadata(index: ContentIndex, chapter: Chapter): Metadata;
// lib/sitemap.ts
export function getSitemapUrls(index: ContentIndex, opts: { includeDrafts: boolean }): string[]; // absolute URLs
// lib/frameworks.ts
export function getFrameworkName(framework: string): string;    // 'react-native' → 'React Native', 'html' → 'HTML', 'web-components' → 'Web Components', else capitalised
export function getFrameworkLogo(framework: string): string;    // '/frameworks/logo-<framework>.svg'
```

Page: `generateStaticParams` from `getChapters(index, { includeDrafts: showDrafts() })`, `dynamicParams = false`. `SubHeader` back link "Back to `<guide title>`" to the guide; on the right the framework selector then the language selector. A guide with one framework shows its name as text; a guide with one language shows a link with `dictionary.helpTranslate` to `<site.repoUrl>/tree/<site.repoBranch>/apps/tutorials#readme`. Selector items link to `getCounterpart(...)`.

Body: `ChapterNav` (`label` is `dictionary.chapters`, entries from `getTocEntries` titled `tocTitle ?? title`) beside `<article lang={language} dir={getLocaleDirection(language)}>` holding the `h1` title, the description, the translation notice when `isTranslationUpToDate(...) === false`, the compiled body, the chapter links, the next-chapter `LinkCard` (`action` is `dictionary.nextChapter`) and the edit link.

The translation notice is a warning `Callout` with `dictionary.translationOutdated` and a link labelled `dictionary.translationOutdatedLink` to the chapter's file on GitHub: `<site.repoUrl>/blob/<site.repoBranch>/<site.contentPath>/<filePath>`. The edit link uses the same URL. Chapter links: a commit `LinkCard` to `<codeGithubUrl>/commit/<commit>` when both exist, and a share `LinkCard` when the guide has `twitterShareText`, with the URL built as in `SRC/src/components/screens/ChapterScreen/ChapterLinks.js`.

`chapterMetadata`: title and description from the chapter; canonical `absoluteUrl(chapter.href)`; `alternates.languages` maps each language that has this chapter in the same guide and framework to its absolute URL, plus `x-default` for English when English has it; image as for the guide.

`getSitemapUrls`: the index, every guide and every chapter, drafts by option. The route is `force-static` and returns a `urlset` with one `loc` per URL.

- [ ] **Step 1: Write the tests**

```ts
test('chapter metadata lists the languages the chapter exists in', () => {
  const m = chapterMetadata(fixtureIndex, getChapter(fixtureIndex, enOne)!);
  expect(m.alternates?.canonical).toBe('https://storybook.js.org/tutorials/alpha/react/en/one/');
  expect(m.alternates?.languages).toEqual({
    en: 'https://storybook.js.org/tutorials/alpha/react/en/one/',
    es: 'https://storybook.js.org/tutorials/alpha/react/es/one/',
    'x-default': 'https://storybook.js.org/tutorials/alpha/react/en/one/',
  });
});
test('a chapter with no English version has no x-default', ...); // alpha/vue/fr/two
test('sitemap lists the index, guides and chapters, without drafts', () => {
  const urls = getSitemapUrls(fixtureIndex, { includeDrafts: false });
  expect(urls).toContain('https://storybook.js.org/tutorials/');
  expect(urls).toContain('https://storybook.js.org/tutorials/alpha/');
  expect(urls).toContain('https://storybook.js.org/tutorials/alpha/react/es/three/');
  expect(urls.some((u) => u.includes('/beta/'))).toBe(false);
});
test('framework names', () => {
  expect(getFrameworkName('react-native')).toBe('React Native');
  expect(getFrameworkName('svelte')).toBe('Svelte');
});
```

- [ ] **Step 2: Run `npx vitest run lib`** — expected: FAIL.
- [ ] **Step 3: Implement**
- [ ] **Step 4: Run `npx vitest run && npx tsc --noEmit && npx next lint && npx next build`** — expected: PASS; the build generates 319 chapter pages.
- [ ] **Step 5: Run `npx next start -p 3002` and check**
  - `curl -s localhost:3002/tutorials/sitemap/sitemap-0.xml | grep -c '<loc>'` prints 324
  - `/tutorials/intro-to-storybook/react/en/get-started/` is 200
  - `/tutorials/intro-to-storybook/svelte/de/get-started/` is 404
  - `/tutorials/intro-to-storybook/react/en/get-started` redirects to the URL with the slash
- [ ] **Step 6: Open in a browser, light and dark**
  - an English chapter: sidebar marks the current chapter; a `diff` block's copy button yields the file without markers
  - `/tutorials/intro-to-storybook/react/ar/get-started/`: prose is right-to-left, code blocks left-to-right
  - `/tutorials/intro-to-storybook/react/de/get-started/`: the out-of-date notice is in German
  - `/tutorials/ai-ready-design-systems/react/en/get-started/`: choosing pnpm in one snippet switches the others and survives a reload
  - switching language and framework from a chapter the target lacks lands on an existing page
- [ ] **Step 7: Commit** — `Add the tutorials chapter page and sitemap`

---

### Task 14: Documentation and final verification

**Files:**
- Create: `apps/tutorials/README.md`, `apps/tutorials/MIGRATION-DECISIONS.md`
- Modify: root `README.md` (list `apps/tutorials` and `apps/addon-catalog` under Monorepo)

`README.md`: running the app; the Netlify settings it needs (base directory `apps/tutorials`, build command `npm run build:tutorials` from the repository root, `NEXT_PUBLIC_ALGOLIA_API_KEY`, and `CONTEXT` as Netlify sets it); the deploy-preview check from the spec's Deployment section; adding a guide, a chapter and a translation, with the frontmatter reference from `SRC/README.md` rewritten for MDX, the snippet and title fence syntax, `Callout`, `Video`, `draft` and `Todo`, and the translation-status file.

`MIGRATION-DECISIONS.md`: the thirteen entries in the spec, each stating the behaviour now, what it was on the Gatsby site and what follows from it, then a "Follow-ups" list with the three deferred items from the spec.

- [ ] **Step 1: Write both files and the root README change**
- [ ] **Step 2: Run from the root: `npx turbo run lint typecheck` and `npx turbo run test --filter=tutorials --filter=@repo/ui`** — expected: no failure that was not in the baseline.
- [ ] **Step 3: Run `npx turbo run build --filter=tutorials --filter=addon-catalog`, and `--filter=frontpage` where the docs download works** — expected: PASS.
- [ ] **Step 4: Confirm no forbidden dependency** — `grep -rE "components-marketing|design-system|@storybook/theming|@emotion" apps/*/package.json packages/*/package.json` prints nothing new (frontpage's existing `@emotion/is-prop-valid` is the only match).
- [ ] **Step 5: Compare six pages with the Gatsby site** — the index, a guide, an English chapter, the Arabic chapter, a chapter with tabbed snippets and a chapter with `diff` blocks, against `https://storybook.js.org/tutorials/...` when reachable, else against the source components. Same sections, same text, working links and media.
- [ ] **Step 6: Commit** — `Document the tutorials app`
