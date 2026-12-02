# Tutorials: content update, full-width guide hero, Markdown for agents

Builds on `docs/superpowers/specs/2026-11-29-tutorials-app-design.md` (the app as it is on
`claude/gifted-galileo-k22c1i`). Three pieces of work, in this order.

## 1. Content update from `chromaui/learnstorybook.com`

### Intent

The tutorials' content moves to this repository for good. Two commits landed on the source
branch (`project/ai-ready-ds-guide`) after the import at `dff446e`:

- `ffa7230` changes the Gatsby site's code: chapter code blocks and asides render like the
  docs' `CodeSnippetsWrapper` and `Callout`. Authoring syntax for fences is unchanged. Asides
  gain variants and options, written as attributes on the aside element.
- `272c50c` edits six files of the AI-ready Design Systems guide (English), using the new aside
  options.

Only the content needs to come over: the app already renders code blocks and callouts with the
components `ffa7230` imitates.

### Requirements

- After this work the content in `apps/tutorials/content` corresponds to the source at
  `272c50c`, converted by the same rules as before. The only files that change are the six the
  second commit touched, unless a conversion rule change affects others; any other changed file
  is explained in the report.
- The differential text check reports 0 differing files out of 323.
- Asides map to `Callout` props:

  | Source | MDX |
  |---|---|
  | `class="aside"` | `<Callout>` (as now) |
  | `class="aside info"` (likewise `positive`, `warning`, `prompt`, `neutral`) | `<Callout variant="info">` |
  | an unknown second class | `<Callout>` |
  | `data-title="…"` | `title="…"` |
  | `data-icon="…"` | `icon="…"` |
  | `data-action-label`, `data-action-copy` | `action={{ label: '…', copy: '…' }}` |
  | `data-action-label`, `data-action-href` | `action={{ label: '…', href: '…' }}` |
  | `data-action-copy` without a label | `action={{ label: 'Copy prompt', copy: '…' }}` |

- Callout behaviour in the app, matching the source site:
  - A `prompt` callout with no `action` has a "Copy prompt" button that copies the callout's own
    text (its text content, as a reader sees it).
  - Authors never write an analytics `event`: the app supplies one for every callout action
    (`TutorialCalloutAction`). `@repo/ui`'s `Callout` sends only the event name, so actions are
    not told apart in analytics.
  - These behaviours live in the app's MDX component map, not in `@repo/ui`.
- The content test that keeps content inert accepts an `action` object literal whose values are
  string literals, and still rejects anything that runs code.
- Documents: the README's authoring section documents `Callout` variants, `title`, `icon` and
  `action` as authors write them in MDX, and the prompt behaviour. `MIGRATION-DECISIONS.md`
  entry 18 names `272c50c` as the last source commit; Follow-up 7's notes on the AI guide's
  overview are updated to what the overview says now.

### Calls made (not discussed)

- The converter in the session scratchpad is extended rather than hand-editing MDX, so the
  differential check still covers the change.
- `data-action-copy` without `data-action-label` copies the `data-action-copy` text, under the
  label "Copy prompt". The source site ignores such a `data-action-copy` and copies the
  callout's visible text; the attribute only makes sense if its text is what gets copied.
- The copied text of an action-less prompt is plain text, as on the source site. Links keep
  their text, not their URL; authors who want a URL in a prompt write the URL itself or give
  the callout an explicit `action` copy text.

## 2. Full-width guide hero

### Intent

On a guide page, the hero's theme colour or gradient fills the full width of the window and runs
up behind the site header, as on the source site and on the main site's home and AI pages,
instead of sitting in a rounded card inside the page column.

### Requirements

- On guide pages only:
  - The themed band spans the viewport width and starts at the top of the page, under the site
    header. The eyebrow bar above the header is unchanged.
  - The header uses its transparent `home` variant (white logo and links, a faint bottom
    border), so the band shows through it. It is not sticky there, as on the main site's home
    page.
  - The "Back to tutorials" link sits on the band, in white, above the hero's content.
  - The hero's content keeps its current alignment with the page column, and its layout at
    each breakpoint.
  - Below the band the page continues as now.
- The index, chapter and 404 pages keep the sticky default header and look as they do now.
- Light and dark colour schemes: the band and header look the same in both, since the band's
  colours are the guide's.
- No layout value depends on the header's height (no negative margins matching it). A
  structure where the guide page renders its own header inside the band (for example route
  groups, so only the other pages get the default header from a shared layout) is preferred.

### Calls made (not discussed)

- The back link moves onto the band rather than staying as a separate bar above it.
- `GuideHero` gains whatever small option it needs (for example a slot above its content for
  the back link); its existing callers keep working.

## 3. Markdown for agents

### Intent

Agents can read every tutorial page as Markdown, find all of them from one index, and fetch a
whole guide in one request. The author will refer to the whole-guide URL from a prompt in the
content, so that URL must be stable and predictable.

### Requirements (agreed)

**URLs** (all under `https://storybook.js.org/tutorials`):

| Markdown | URL | HTML twin |
|---|---|---|
| Chapter | `/<guide>/<framework>/<language>/<chapter>.md` | the chapter page |
| Guide overview | `/<guide>.md` | the guide page |
| Whole guide, one translation | `/<guide>/<framework>/<language>.md` | none |
| Index | `/llms.txt` | the index page |

- The same Markdown is served at a page's own URL when the request's `Accept` header contains
  `text/markdown` and not `text/html` (the docs' rule). The index page answers such a request
  with the `llms.txt` body.
- Each HTML page advertises its Markdown twin with `<link rel="alternate" type="text/markdown">`
  (metadata `alternates.types`): chapter, guide and index (`llms.txt`).
- Responses: `Content-Type: text/markdown; charset=utf-8` (`text/plain; charset=utf-8` for
  `llms.txt`); chapter and whole-guide responses carry `Content-Language` with the chapter's
  language.
- Draft guides have no Markdown in production (same rule as their pages), and are not listed in
  `llms.txt` there.
- The sitemap is unchanged.
- The root `/llms.txt` (in `apps/frontpage`) points its Tutorials line at `/tutorials/llms.txt`.

**What a chapter's Markdown contains:**

- A short header: the chapter title as `#`, its description, then one quoted line naming the
  guide, framework and language, with links to the HTML page and the whole guide's Markdown.
- The chapter's text, converted from its MDX:
  - Markdown stays Markdown. Code fences keep their language and info string as written
    (`title="…"`, `packageManager="…"`), so every package-manager variant appears, labelled.
  - `Callout` becomes a blockquote of its content; a `title` becomes a bold first line.
    Actions are left out.
  - `Badges` becomes a comma-separated line of the badges' text.
  - Raw HTML that has a Markdown equivalent becomes it: `p`, `a`, `img`, `h1`–`h5`, `ul`, `ol`,
    `li`, `code`, `pre`, `strong`/`b`, `em`/`i`, `br`, `hr`, tables. Other wrappers (`div`,
    `span`, `figure`, `details`, `summary`) are unwrapped to their content; a `figcaption`
    becomes a paragraph.
  - Left out: `Video`, `NewsletterForm`, `Todo`, `iframe`, comments.
  - Images and links are absolute URLs. Links to tutorial pages point at their `.md`; hashes are
    kept.
  - No JSX remains outside code.
- A closing line linking the next chapter's Markdown, when there is one.

**Guide overview:** title, hero description, overview, the guide's body converted as above, the
table of contents as a list of chapter `.md` links (default translation: React, English), and
the list of translations, each linking its whole-guide Markdown.

**Whole guide:** the guide's title and overview, then every chapter of that translation in table
of contents order, each under a `##` heading with the chapter title; the chapters' own headings
move down one level. Links between chapters of the same file point at their `.md` URLs.

**`llms.txt`:** a title, one line on what the tutorials are, then per guide: its overview
Markdown, its whole-guide Markdown for each translation, and its chapters (default translation).

**Human UI:** a "Copy markdown" button on chapter pages, labelled and placed as the docs' button
is, copying the chapter's Markdown.

### Calls made (not discussed)

- The conversion works on the parsed MDX tree (remark with `remark-mdx`), not on text with
  regular expressions as the docs' converter does: tutorial content has far more raw HTML and
  nested components.
- Markdown is generated at build time, like the pages. URLs ending in `.md` and `Accept`
  negotiation map onto static route handlers through routing (rewrites or middleware), verified
  with `next start`.
- Absolute URLs use `site.origin` (`https://storybook.js.org`), so Markdown built on a deploy
  preview links to production.
- "Copy markdown" uses the docs' label for consistency.
- Prompt callouts' copy text is not included in Markdown: it is an instruction for a person to
  hand to an agent, and the reader of the Markdown already is one.

### Non-goals

- An agent selector in code snippets.
- Markdown for the 404 page.
- Changing the docs' Markdown endpoints.

## 4. Missing images in draft guides

A Markdown image whose file is not in `public/` yet shows as a broken image in its place (a plain
`<img>` with its `alt`), as on the source site, instead of rendering nothing. Authors of a draft
guide see where an image belongs until they add it. Published guides are unaffected: the content
tests fail on a missing asset outside drafts. The AI-ready Design Systems guide's Droppy image
(`/ai-ready-ds-guide/droppy.png`) is the case at hand.

## Verification

- Content: the differential check (323 checked, 0 differing) and the content tests.
- Callouts: compile tests for each variant and option; a browser check that the action-less
  prompt copies its text and the explicit one copies its `copy` text.
- Hero: screenshots of a guide page with a colour theme and one with a gradient theme, at 1280px
  and 375px, light and dark; the index and a chapter page unchanged.
- Markdown: unit tests per conversion rule on fixtures; a content test that converts every
  chapter, guide and whole guide and asserts no JSX outside code, absolute URLs only, and every
  internal `.md` link resolving to a generated file; a built app checked with `curl` for each URL
  shape, the `Accept` negotiation, the headers, a draft guide in production, and the alternate
  links; the root `/llms.txt` line in frontpage.
