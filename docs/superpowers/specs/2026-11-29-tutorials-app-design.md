# Tutorials app: design

## Intent

Storybook's tutorials (storybook.js.org/tutorials) are served by a Gatsby site in
`chromaui/learnstorybook.com`, styled with emotion on `@storybook/design-system` and
`@storybook/components-marketing`. Those libraries are frozen on old React peers and are a
second design language next to the one the main site uses.

This work makes the tutorials a Next.js app in this monorepo, `apps/tutorials`, built from the
same parts as the main site: Tailwind, `@repo/ui`, MDX. The tutorials then share chrome, prose
styling, code blocks and snippet behaviour with the docs, and every piece of UI they need exists
once, in `@repo/ui`, on current React.

The source of truth for the migration is the `project/ai-ready-ds-guide` branch at commit
`dff446e`. It contains everything on `master` plus the unfinished "AI-ready Design Systems"
guide and the tabbed-snippet feature that guide uses.

## Goals

- `apps/tutorials` serves every page the Gatsby site serves, at the same URLs, under
  `/tutorials`: the index, 4 guide pages and 319 chapter pages (12 languages, 5 frameworks).
- All content is MDX and compiles through the same pipeline as the docs.
- Styling is Tailwind. Presentational components come from `@repo/ui`.
- Components the tutorials need and the main site already has are shared through `@repo/ui`,
  not duplicated: the docs' tabbed code snippets, the 404 screen, the image and video elements.
- The app is localisable by chapter language without any effect on `apps/frontpage`.
- `apps/tutorials/MIGRATION-DECISIONS.md` records every behaviour that differs from the Gatsby
  site.

## Non-goals

- Translating the site chrome (`Header`, `Footer`), the index page or the guide pages. They are
  English today and stay English.
- Pixel parity with the Gatsby site. Chapter pages take on the docs' look; the index and guide
  pages keep their structure and their per-guide theme colour or gradient.
- Porting the whole `@storybook/components-marketing` library. Only what the tutorials use is
  needed, and most of it already exists in `@repo/ui`.
- Finishing the AI guide's content.
- Refactoring `apps/frontpage` beyond the components that move to `@repo/ui`.
- Guides without a framework level in their path. The Gatsby site supports
  `/:guide/:language/:chapter/`; no guide uses it.
- Switching the production proxy. That is a Netlify setting (see Deployment).

## Anti-goals

- `@storybook/components-marketing`, `@storybook/design-system`, `@storybook/theming` or emotion
  as a dependency of anything in this repo.
- A changed URL for any existing page.
- A visible or behavioural change to the docs caused by moving their components.
- A converted chapter whose text differs from its source, in any language.

## Current state

### Source site

| Aspect | How it works |
|---|---|
| Routing | `pathPrefix: '/tutorials'`, `trailingSlash: 'always'`. Pages are derived from file paths: `content/:guide/index.md` is a guide, `content/:guide/:framework/:language/:chapter.md` is a chapter. |
| Content | 323 Markdown files: 4 guide indexes, 319 chapters. Files per language: en 73, es 55, pt 36, ja 30, ko 25, zh-CN 20, it 20, fr 20, zh-TW 10, nl 10, de 10, ar 10. |
| Guide frontmatter | `title`, `description`, `heroDescription`, `overview`, `order`, `themeColor`, `toc`, and optionally `themeGradientName`, `isNew`, `heroAnimationName`, `coverImagePath`, `thumbImagePath`, `codeGithubUrl`, `contributorCount`, `authors`, `contributors`, `twitterShareText`. |
| Chapter frontmatter | `title`, `description`, and optionally `tocTitle`, `commit`. |
| Chapter order | The guide's `toc` lists chapter slugs. A chapter missing in a translation is skipped. A file not in `toc` is still a page, just unlisted. |
| Translation status | `gatsby-config.js` holds `storybookVersion` and a `tutorialStatus` map (guide, framework, language to the Storybook version the translation targets). A chapter whose version differs shows a notice, translated per language from `src/lib/locales`. |
| Assets | 93 MB in `static/` (164 png, 85 mp4, 58 svg, 34 gif, 12 jpg). Content references them by root-relative URL, e.g. `/intro-to-storybook/foo.png`. No relative asset links exist. |
| Screens | `IndexScreen`, `GuideScreen`, `ChapterScreen`, `NotFoundScreen` under `src/components/screens`, with their parts under `basics` and `composite`. |

### This monorepo

- `apps/addon-catalog` is the precedent for a sibling app: Next 14 App Router, `basePath:
  '/addons'`, `Header`/`Footer`/`Container` from `@repo/ui`, Tailwind through
  `@repo/tailwind-config`, deployed as its own Netlify site and proxied by
  `apps/frontpage/lib/generateRedirects/static-redirects`.
- The same file already proxies `/tutorials/*` to
  `https://storybook-tutorials.netlify.app/tutorials/:splat`.
- `apps/frontpage` reads `https://storybook.js.org/tutorials/sitemap/sitemap-0.xml` in
  `app/tutorials/sitemap.ts` and `scripts/copy-other-sitemaps.ts`.
- Docs pages compile MDX with `compileMDX` from `next-mdx-remote/rsc`, using `MDXRemoteOptions`
  and `mdxComponents` from `@repo/ui` (remark-gfm, rehype-slug, rehype-pretty-code).
- `@repo/ui` uses Tailwind with the `ui-` prefix and ships a prebuilt stylesheet. It has a
  Storybook (port 6002) with an MCP server, and Chromatic runs on it in CI.

## Constraints

- Next 14 and React 18, matching the other apps, so the workspace keeps one version of each.
- npm workspaces. A package whose peers exclude React 18 cannot be installed without overrides.
- `CLAUDE.md` requires the `storybook-ui` MCP server for component work in `packages/ui`, and
  `storybook-frontpage` for `apps/frontpage`.
- Next's `i18n` configuration only exists for the Pages Router. The App Router's documented
  approach is a locale route segment with per-locale dictionaries.
- With a `basePath`, `next/link` prefixes URLs automatically; `next/image` and raw elements do
  not.

## Approaches

### Where the UI lives

1. **Rebuild inside the app.** Fastest to write, no change to shared code. Leaves the tutorials
   with their own copies of things the main site has (snippets, 404, media elements) and adds
   nothing reusable.
2. **Import the legacy packages into the app only.** Least new code. They peer on React 17 and
   below, framer-motion 7 and `@storybook/theming` 6, so npm needs overrides, and emotion needs
   a style registry under the App Router. It keeps the second design language alive.
3. **Everything presentational in `@repo/ui`; the app holds routes, content and composition.**
   Reusable main-site components move to `@repo/ui`; components the tutorials need and nothing
   has yet are written there. More shared code changes, covered by the existing Storybook and
   Chromatic setup.

Chosen: 3. It is the only option that leaves one implementation of each component on current
React.

### Internationalisation

1. **The existing language path segment is the locale; dictionaries per locale.** URLs do not
   change. Matches what is actually translated (chapters). No library. `@repo/ui` is untouched,
   so the main site cannot be affected.
2. **`next-intl` with locale-first URLs** (`/tutorials/ja/intro-to-storybook/...`). Makes the
   index, guide pages and chrome translatable. Costs a redirect for every existing URL, string
   props on `Header` and `Footer`, and translations nobody has written.
3. **Next's built-in `i18n` config.** Pages Router only.

Chosen: 1. Option 2 remains possible later; nothing in option 1 blocks it.

### Tabbed snippets

1. **A new tabs component** fed by the adjacent-fence syntax. Two snippet components in the
   repo with different behaviour.
2. **The docs' `CodeSnippets`, moved to `@repo/ui`,** fed by the adjacent-fence syntax. One
   component; the reader's package-manager choice carries between docs and tutorials.
3. **Explicit JSX in content** instead of adjacent fences. No remark step, noisier authoring.

Chosen: 2.

### Converting the content

A one-off scripted conversion that works on the Markdown syntax tree, followed by a
differential check of every file (see Verification). Hand conversion of 323 files in 12
languages is not checkable. The script is a migration tool and is not committed.

## Design

### App shell

`apps/tutorials` mirrors `apps/addon-catalog`: package name `tutorials`, `next.config`,
`tailwind.config.ts` with the shared preset, `postcss.config`, `tsconfig.json` extending
`@repo/typescript-config/nextjs.json`, ESLint extending `@repo/eslint-config/next.js`, a root
layout with the Nunito Sans font variable, `Header`, `Footer`, `Providers` (theme and
Plausible) and Google Analytics.

`next.config`:

- `basePath: '/tutorials'`, `trailingSlash: true`, `images.unoptimized: true`,
  `transpilePackages: ['@repo/ui', '@repo/utils']`, wrapped in `withPlausibleProxy`.
- Redirects carried over from the Gatsby site's `_redirects`: `/` (outside the base path) to
  `/tutorials/`, and `/tutorials/create-an-addon` to the docs page on writing addons.

Routes, all statically generated with `dynamicParams = false`:

| Path under `/tutorials` | Page |
|---|---|
| `/` | Index: every guide, ordered by `order` |
| `/[guide]/` | Guide |
| `/[guide]/[framework]/[language]/[chapter]/` | Chapter |
| `/sitemap/sitemap-0.xml` | Sitemap of all pages, at the path `apps/frontpage` already reads |
| anything else | 404 |

The root `package.json` gains `build:tutorials`. The dev server uses port 3002.

### Content

Content lives in `apps/tutorials/content`, with the Gatsby layout and `.mdx` extensions:
`content/:guide/index.mdx` and `content/:guide/:framework/:language/:chapter.mdx`. Assets move
from `static/` to `apps/tutorials/public/` at the same relative paths, so the URLs in content
stay valid once the base path is applied.

A content module in the app (`lib/content`) reads the tree once per build and exposes:

- guides, sorted by `order`, with validated frontmatter;
- for a guide, framework and language: the chapters in `toc` order, skipping missing ones;
- for a chapter: its compiled content, frontmatter, next chapter, and the same chapter's
  location in every other language and framework of the guide;
- the fallbacks the Gatsby site uses when a counterpart is missing: the first chapter of that
  translation, else the first English chapter of that framework;
- per guide, the best entry page for each language (first chapter in React, else in any
  framework, else any page), used for the language links in the guide hero.

Frontmatter is validated when read, and a file that fails validation fails the build.

`storybookVersion` and `tutorialStatus` move to a typed data file in the app. A chapter shows
the "translation out of date" notice when its entry's version differs from `storybookVersion`.

A guide may set `draft: true`. Draft guides are built in development and on deploy previews
and are absent from production: no index card, no pages, no sitemap entries. The AI guide is
marked draft. A `<Todo>` MDX element, for author notes, renders only where drafts render.

### MDX pipeline

Chapters and guide bodies are compiled with `compileMDX` from `next-mdx-remote/rsc`, using
`MDXRemoteOptions` and `mdxComponents` from `@repo/ui`, plus one remark plugin and the element
overrides below.

| Gatsby piece | Replacement |
|---|---|
| `gatsby-transformer-remark`, Prism via design-system `Highlight` | `compileMDX` with `MDXRemoteOptions`; highlighting by rehype-pretty-code with the `@repo/ui` themes |
| `gatsby-remark-code-titles` | rehype-pretty-code's `title="…"` meta, shown in the code block header by `Figure` and `Pre` |
| `gatsby-remark-code-buttons-with-diff-support` | The `Pre` copy button, on every block. Copying a `diff` block yields the resulting file (see below) |
| `gatsby-remark-code-tabs` | A remark plugin in the app that groups adjacent snippet fences into one `CodeSnippets` element |
| `gatsby-remark-images`, `gatsby-plugin-sharp` | An `img` override rendering `next/image` with the file's intrinsic dimensions |
| `gatsby-remark-prefix-links` | `basePath`, plus overrides for `a`, `img` and `Video` that apply it to root-relative URLs |
| `gatsby-remark-copy-linked-files` | Nothing; content has no relative asset links |

**Diff blocks.** The 196 `diff` blocks are whole-file listings with a few marked lines (median
20 lines, about a fifth of them marked; 54 blocks contain removed lines). A reader copies them
to get the file as it should be after the step. The text a `diff` block copies therefore omits
lines starting with `-` and drops the leading `+` from added lines, as the Gatsby plugin did.
This is implemented in `@repo/ui`, where the MDX options capture a block's raw text, and is
opt-in: the tutorials compile with `MDXRemoteOptionsWithDiffCopy`, while `MDXRemoteOptions`,
which the docs use, copies every block as written. The docs' `diff` blocks do not follow the
whole-file convention, so they keep copying verbatim, `+` and `-` included.

**Snippet groups.** The remark plugin replaces a run of adjacent fences that carry
`packageManager="…"` meta with one `CodeSnippets` element. The app's server-side wrapper
highlights each fence with the same function the docs use and renders `CodeSnippets` from
`@repo/ui`. Fence meta uses the docs' quoted form, so both sites author snippets the same way.

**Raw HTML in content.** MDX passes elements produced from Markdown syntax through the
component map, but not lowercase elements written as JSX. Two remark steps in the app close
that gap. One makes raw `a`, `p`, `h1`–`h5`, `ul`, `ol`, `li`, `code`, `hr` and table elements
resolve to the same components as their Markdown equivalents, so they are styled alike. The
other applies the base path to root-relative `src` and `poster` values on raw `img`, `source`
and `video` elements, which stay raw to keep their attributes. `figure` and `figcaption` also
stay raw: in the shared component map they belong to code blocks, where the caption is hidden.

Element overrides passed to `compileMDX`:

| Element | Behaviour |
|---|---|
| `a` | Root-relative links to tutorial pages use `next/link`; everything else is a plain anchor |
| `img` | Resolves the file under `public/`, renders the shared image element with the base path applied |
| `Video` | The shared video element with the base path applied; optional `width` (a maximum, centred) and `controls` |
| `Callout` | From `@repo/ui`; replaces `class="aside"` blocks |
| `CodeSnippets` | The app's wrapper described above |
| `NewsletterForm` | From `@repo/ui`; replaces the mailing-list iframe |
| `Badges`, `Badge` | The "What you'll build" technology list on guide pages, built on `Pill` |
| `Todo` | Author note, draft builds only |

### Converting Markdown to MDX

Each `.md` file becomes one `.mdx` file with the same frontmatter and these changes:

| In the Markdown | In the MDX |
|---|---|
| Fence info `js:title=src/Task.js` | `js title="src/Task.js"` |
| Fence info with `:clipboard=false` (110 fences: 81 `shell`, 27 `json`, 2 `yaml`) | The language alone, e.g. `shell` |
| Fence info `sh packageManager=npm` | `sh packageManager="npm"` |
| `<p class="aside">` and `<div class="aside">` (371) | `<Callout>` |
| `<video autoPlay muted playsInline loop><source src="…"/></video>` (245) | `<Video src="…" />` |
| The same with `style="width:480px; …"` or `width:520px` (102) | `<Video src="…" width={480} />`; the video is centred and no wider than that |
| `<video autoPlay muted playsInline controls>` (7) | `<Video src="…" controls />`; it shows controls and does not loop |
| A raw `<h1>`–`<h5>` containing only text | A Markdown heading, so it gets an anchor |
| `<iframe src="https://upscri.be/…">` (33, in `conclusion` chapters) | `<NewsletterForm />` |
| `<div class="badge-box">` with `<div class="badge">` children (guide indexes) | `<Badges>` with `<Badge>` children |
| `<div class="TODO">` | `<Todo>` |
| `<div style="direction: rtl">` wrappers (Arabic chapters) | Removed; the chapter page sets the direction |
| `<div style="direction: ltr">` wrappers | `<div dir="ltr">` |
| Other raw HTML | Valid JSX: `className`, self-closed void elements, `style` objects |
| HTML comments | MDX comments |
| Indented code blocks | Fenced code blocks (MDX has no indented code) |
| Literal `{` or `}` in prose | Escaped |
| Frontmatter key `descrição:` (three Portuguese `deploy` chapters) | `description:` |

Chapter frontmatter requires `title` and `description`. The three Portuguese chapters above
have no description on the Gatsby site because their key is misspelled; correcting it gives
them the description their translator wrote.

The only references to `github.com/chromaui/learnstorybook.com` in content are in the 28
`contribute` chapters: 28 links to its issue tracker and 28 to issue #3, the thread where
translations are coordinated. They are left as they are (see Open questions). References to the
tutorial's example-code repositories are also left alone.

### Internationalisation

- The `[language]` segment is the locale. The app's i18n module lists the supported locales
  with their native name and writing direction (`ar` is right-to-left) and rejects unknown ones
  with a 404.
- Each locale has a dictionary typed against the English one. Lookup falls back to English key
  by key. The notice strings that exist today are carried over for all 12 languages; other
  strings on the chapter page (for example "Chapters", "Next chapter", "Edit on GitHub") start
  in English and can be translated by adding keys.
- The Korean notice is stored under `kr` in the Gatsby site while Korean content lives under
  `ko`, so Korean chapters show the English notice there. Here the dictionary is keyed `ko`.
- The document stays `<html lang="en">`, because the chrome is English. In the chapter's
  `<article>`, an element around the title, description, out-of-date notice and body carries
  `lang` and `dir` for its language; the cards and edit link after it, whose strings fall back
  to English, are outside it, except that the next-chapter card's title and description carry
  the chapter's `lang`. Chapter list entries carry their chapter's `lang`, and the guide
  page's language links carry `lang` and `hrefLang`. Code blocks stay left-to-right inside
  right-to-left text.
- Chapter metadata lists every language the chapter exists in as `hreflang` alternates, with
  English as `x-default`, and a canonical URL of the page itself.
- Nothing in `@repo/ui` or `apps/frontpage` takes a locale; shared components take a `lang`
  value only to mark their text's language.

### Components

The rule: `@repo/ui` holds components that take props and know nothing about tutorial content.
`apps/tutorials` holds routes, content loading, i18n, MDX wiring and page composition.

**Moved from `apps/frontpage` to `@repo/ui`.** `apps/frontpage` imports them from `@repo/ui`
afterwards; docs pages must render and behave as before.

| Component | What moves | What stays in `apps/frontpage` |
|---|---|---|
| `CodeSnippets` | The client component with its tabs, dropdown, filter and active-content logic, tab-variant and Vue-title helpers, stories, mocked data and unit tests. It becomes controlled: it receives the snippet content, the active renderer, language, package manager and remembered tabs, change handlers, and slots for the docs-only parts. The function that highlights one fence moves too. | The server wrapper that reads `content/snippets/<version>/…`, `DocsProvider`, the renderer coercion based on the docs path, and the CSF information banners, passed in through the slots |
| 404 screen | The screen body, `PuzzlePieces` and the search illustration, as a `NotFound` component. `framer-motion` becomes a dependency of `@repo/ui`. | `app/not-found.tsx`, wrapping it in `Header` and `Footer` |
| `Video` | The element itself | Resolving versioned docs asset paths |
| `Img` | Rendering `next/image` from a URL and a file whose dimensions are read | Resolving versioned docs asset paths |

The snippet preference cookie names (`sb-docs-package-manager` and its siblings) move from
`apps/frontpage/constants.ts` to `@repo/utils`. The tutorials read and write the same
package-manager cookie, so one choice applies on both sites.

**Used from `@repo/ui` as they are:** `Header`, `Footer`, `Container`, `SubHeader`, `Button`,
`DropdownMenu`, `Pill`, `GradientBadge`, `Callout`, `NewsletterForm`, `Search`, `mdxComponents`.
`SubHeader` already covers the Gatsby site's sub-navigation: tabs on the index page, a back
link with a right-hand slot on guide and chapter pages.

**New in `@repo/ui`,** each with stories, light and dark styles:

| Component | Replaces (Gatsby site) | Used on |
|---|---|---|
| `GuideHero` | `GuideScreen/Hero`, `Stat` | Guide page: title, description, call to action, language links, stats, cover image, on the guide's theme colour or named gradient |
| `GuideCard` | `IndexScreen/Guide` | Index page: thumbnail, title, description, chapter count, optional "New" marker, theme background |
| `ChapterList` | `GuideScreen/TableOfContents` | Guide page: numbered chapters with descriptions |
| `ChapterNav` | `ChapterScreen/Sidebar`, `TableOfContents` | Chapter page: sticky list of chapters, current one marked |
| `LinkCard` | `BoxLink`, `ShadowBoxCTA`, `CTA` | Chapter page: next chapter, code commit link, share link |
| `User` | `composite/User`, design-system `Avatar` | Authors, reviewers, testimonials |

The named gradients (`sunrise`, `aiAurora`) and the hero image animation (`float`) move with
`GuideHero` and `GuideCard`. An unknown gradient name falls back to the theme colour.

**In the app,** composed from the above: the index page sections (pitch, guide grid, logo row,
testimonials, community avatars), the guide page layout (hero, overview, chapter list, body,
contributors), the chapter page layout, the framework and language selectors (`DropdownMenu`),
and the translation notice (`Callout`).

### Pages

**Index.** `SubHeader` tabs (Documentation, Tutorials), the pitch, one `GuideCard` per
non-draft guide, the logo row, three testimonials, and the community avatars. The avatars are
fetched in the browser from the GitHub contributors API of `chromaui/learnstorybook.com`, which
remains the record of who wrote the content.

**Guide.** `GuideHero`, then the overview and `ChapterList` beside the guide's MDX body and its
authors and reviewers. `SubHeader` links back to the index.

**Chapter.** `SubHeader` with a link back to the guide and, on the right, the framework and
language selectors. `ChapterNav` beside the article: title, description, the out-of-date notice
when it applies, the MDX body, then the commit and share `LinkCard`s, the next-chapter
`LinkCard`, and an "Edit on GitHub" link to the file in `storybookjs/web`. A guide with a
single framework shows its name instead of a selector; a guide with a single language shows a
"Help us translate" link instead, as today.

**404.** `NotFound` from `@repo/ui` between `Header` and `Footer`.

### Metadata

Titles follow `"<page title> | Storybook Tutorials"`. Description, canonical URL, Open Graph
and Twitter card tags match what `PageHead` emits today, including the per-guide
`opengraph-cover.jpg`. The Google site verification tag is carried over.

### Deployment

The app is built as its own Netlify site, like `apps/addon-catalog`, and reached through the
existing `/tutorials/*` proxy rule. Repointing the `storybook-tutorials` Netlify site at this
repository (or creating a new site and changing the rule's host) is done in Netlify and is the
moment the new app goes live. Until then the Gatsby site keeps serving production.

`apps/tutorials` is the first app here to serve a `public/` directory under a `basePath` on
Netlify: `apps/addon-catalog` has no `public/`, and carries an unused script that relocates
public files under the base path, which suggests the platform once needed help with it. Every
image and video depends on this. Before the proxy is repointed, a deploy preview of the app is
checked by loading a chapter page and one image and one video URL under `/tutorials/`. If the
assets are not served there, the host is not serving `public/` under the base path. Any remedy
must leave `public/` in place during `next build`, because Markdown images read their dimensions
from it while pages are generated (a missing file renders nothing, without failing the build), so
files can only be copied to where the host serves them from after the build.

`apps/tutorials/README.md` documents the Netlify settings the app needs (base directory, build
command, `NEXT_PUBLIC_ALGOLIA_API_KEY`), the deploy-preview check above, how to run the app,
and how to add a guide, a chapter or a translation. The authoring section replaces the one in
the Gatsby repository's README.

### MIGRATION-DECISIONS.md

`apps/tutorials/MIGRATION-DECISIONS.md` lists what behaves differently from the Gatsby site.
Each entry states the behaviour now, what it was, and what follows from it. Entries:

1. Copying a `diff` block yields the resulting file. Kept from the Gatsby site; it applies in the
   tutorials. It is available to other apps through `@repo/ui`, but the docs do not use it.
2. Every code block has a copy button; `clipboard=false` no longer exists.
3. Code titles use `title="…"` fence meta.
4. Tabbed snippets are the docs' `CodeSnippets`. The package-manager choice is shared with the
   docs through a cookie; the `localStorage` preference and arbitrary tab-group keys are gone.
5. Images are not resized or given a blur-up placeholder.
6. The mailing-list embed is `NewsletterForm`; signups go to the Mailchimp list.
7. Asides are `Callout`s.
8. Language handling: unchanged URLs, English chrome, `lang` and `dir` on the translated text,
   dictionaries with English fallback. Two content fixes: Korean chapters show the Korean
   out-of-date notice, and three Portuguese `deploy` chapters have a description.
9. `draft: true` on a guide and the `<Todo>` element.
10. Guides must have a framework level.
11. No dependency on the design-system or marketing packages.
12. Content history before the migration is in `chromaui/learnstorybook.com` at `dff446e`;
    "Edit on GitHub" points at `storybookjs/web`.
13. Removed: the route-change spinner and the "Get support" links in the sub-navigation.

The file ends with a follow-ups list: migrating tutorial issues and the translation thread out
of `chromaui/learnstorybook.com` and updating the `contribute` chapters' links; confirming the
Netlify settings with the deploy-preview check; adding `droppy.png`.

## Verification

- **Conversion.** For every file, the visible text of the MDX rendered through the new pipeline
  equals the visible text of the original Markdown rendered through plain remark and rehype,
  after normalising whitespace and the intended replacements (newsletter form, removed
  direction wrappers). Run during the migration against a checkout of the source branch.
- **Content tests** (Vitest, committed): every MDX file compiles; every root-relative asset
  reference in a published guide resolves to a file in `public/` (in a draft guide a missing
  asset is reported, not a failure, and the `img` override renders nothing for it); every link
  to a tutorial page resolves; every
  framework and language directory has a translation-status entry; every `toc` entry exists in
  at least one framework and language of its guide. English is not required: `using-addons` is
  in the intro guide's `toc` and exists only in translations.
- **Unit tests** (Vitest): the content module's ordering, fallbacks and language links; the
  translation-status lookup; theme background resolution; the snippet-grouping remark plugin;
  the `diff` copy text; dictionary fallback. The Gatsby repository's tests for the equivalent
  functions are the starting point.
- **Components.** Stories for every new and moved component in the `packages/ui` Storybook. The
  moved `CodeSnippets` stories and tests pass unchanged in behaviour.
- **Build.** `next build` generates every page. Lint and typecheck pass in `apps/tutorials`,
  `packages/ui` and `apps/frontpage`.
- **Rendered pages.** The index, a guide, an English chapter, the Arabic chapter, a chapter
  with tabbed snippets and a chapter with `diff` blocks are opened in a browser in light and
  dark themes and compared with the Gatsby site for content and structure.

## Left to the builder

- File and module names inside `apps/tutorials` and `packages/ui/src`, and the exact prop names
  of the new components.
- The tool used to convert raw HTML to JSX, as long as the conversion check passes.
- Whether the header over the guide hero uses the existing inverse variant or sits above it,
  judged on the rendered page for each theme.
- Which `Callout` variant asides use, and whether a leading emoji becomes its icon.
- Which unreferenced files in `static/` are left behind.
- The translation of new dictionary keys; English is acceptable for all of them.
- Analytics events beyond what the shared components already send.

## Deferred

These are not part of this work. Each is a follow-up in `MIGRATION-DECISIONS.md`.

1. **Issue tracker and translation thread.** The `contribute` chapters send readers to the
   issue tracker of `chromaui/learnstorybook.com` and to its issue #3, where translations are
   coordinated. The links stay as they are. Moving tutorial issues and that thread to a new
   home, and then updating the 56 links, is a separate task.
2. **Netlify settings.** This repository has no Netlify configuration file, so the settings of
   the `apps/addon-catalog` site are not visible here. The README states what `apps/tutorials`
   needs from Next's and Turborepo's standard behaviour; the deploy-preview check in Deployment
   is what confirms them.
3. **`droppy.png`.** `content/ai-ready-design-systems/index.md` references
   `/ai-ready-ds-guide/droppy.png`, which is not in the source repository. The reference is
   kept, and the image appears once the file is added under `public/`.

## Known gaps in the source

- Five of the AI guide's nine chapters are stubs. They are converted as they are.
