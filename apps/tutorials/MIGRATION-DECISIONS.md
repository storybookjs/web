# Differences from the Gatsby site

Until this app, storybook.js.org/tutorials was a Gatsby site in [`chromaui/learnstorybook.com`](https://github.com/chromaui/learnstorybook.com), styled with `@storybook/design-system` and `@storybook/components-marketing`. This app serves the same pages at the same URLs, with the same text, from the same content converted to MDX. This file lists where it behaves differently, and what follows from each difference. How to run the app and write content is in the [README](./README.md).

## Code blocks

### 1. Copying a `diff` block copies the resulting file

**Now:** in the tutorials, the copy button of a `diff` block copies the file as it is after the step: lines starting with `-` are left out, and the leading `+` is removed from added lines. The transform is `copyDiffAsResult` in `@repo/ui` (`packages/ui/src/mdx/copy-text.ts`), which this app gives to `createMdxOptions` as the copy text of its code blocks. Other apps can do the same, but the docs do not: their `diff` blocks copy as written, `+` and `-` included.

**Gatsby site:** the same behaviour, from the `gatsby-remark-code-buttons-with-diff-support` plugin.

**Follows:** readers keep getting a file they can paste. Any line of a tutorial's `diff` block that starts with `-` is dropped from the copied text, so unchanged lines must not start with `-` or `+`.

### 2. Every code block has a copy button

**Now:** every fenced code block has a copy button.

**Gatsby site:** `:clipboard=false` after the language hid it, on 110 blocks: 81 `shell`, 27 `json` and 2 `yaml` fences.

**Follows:** there is no way to hide the button, and `clipboard=false` is not part of the fence syntax. Those 110 blocks, terminal commands and output as well as JSON and YAML listings, now have one.

### 3. Code titles use `title="…"`

**Now:** a title is written as fence meta, `js title="src/Task.js"`, and shown in the code block's header, as in the docs.

**Gatsby site:** `js:title=src/Task.js`, from `gatsby-remark-code-titles`.

**Follows:** the tutorials and the docs share one fence syntax. The old form is not recognised: in a fence written that way, `js:title=src/Task.js` would be taken as the language.

### 4. Tabbed snippets are the docs' `CodeSnippets`

**Now:** adjacent fences with `packageManager="…"` meta become one `CodeSnippets` element from `@repo/ui`, the component the docs use. The reader's package manager is kept in the docs' `sb-docs-package-manager` cookie.

**Gatsby site:** a code-tabs plugin grouped adjacent fences with any `key=value` meta (`packageManager=npm`, `framework=vue`) and remembered each group's choice in `localStorage` under `learnstorybook.codeTabs.<key>`.

**Follows:** a package manager chosen in the docs applies in the tutorials and the other way round. Only `packageManager` groups exist, with the values `npm`, `npx`, `yarn` and `pnpm`; an unknown value fails the build, and fences with any other key are shown one after another as separate blocks. Choices readers saved on the Gatsby site are not read.

## Media and embeds

### 5. Images are not resized and have no blur-up placeholder

**Now:** a Markdown image renders `next/image` with the file's own dimensions, served unchanged from `public/` (`images.unoptimized`), scaled down to fit the column.

**Gatsby site:** `gatsby-remark-images` produced resized copies up to 800px wide and showed a blurred placeholder while each loaded.

**Follows:** readers download the original files. Images should be exported at the size they are shown and compressed before they are added.

### 6. The mailing-list embed is `NewsletterForm`

**Now:** `<NewsletterForm />` from `@repo/ui`, the form the main site uses. Signups go to Storybook's Mailchimp list.

**Gatsby site:** an `upscri.be` iframe in each of the 33 `conclusion` chapters.

**Follows:** tutorial readers join the same list as the main site's subscribers, and the Upscribe form no longer receives signups from the tutorials. The form matches the site's styles and theme.

### 7. Asides are `Callout`s

**Now:** `<Callout>` from `@repo/ui`, the docs' callout, with its variants, titles, icons and actions: `<Callout variant="info" title="…" icon="…" action={{ label: '…', copy: '…' }}>`. An aside without a variant is neutral. A leading emoji in the text stays part of the text. A `prompt` callout without an action has a "Copy prompt" button that copies its text. Every action sends the analytics event `TutorialCalloutAction`.

**Gatsby site:** `<div class="aside">` and `<p class="aside">`, with the variant (`neutral`, `positive`, `info`, `warning` or `prompt`) as a second class and the options as `data-title`, `data-icon`, `data-action-label`, `data-action-copy` and `data-action-href`. An aside with `data-action-copy` but no `data-action-label` showed the variant's own button, which copied the visible text.

**Follows:** asides look like the docs' callouts, in light and dark themes. Content inside a `Callout` is Markdown. `class="aside"` has no styles any more. A `data-action-copy` without a label became `action={{ label: 'Copy prompt', copy: '…' }}`, so the button copies the text the author wrote for it. Callout actions are not told apart in analytics. A title is shown in the text's weight, as in the docs, where the Gatsby site set it bold; `**…**` in the title makes it bold. A title takes inline Markdown, not HTML. An action's `href` must be an `http:`, `https:` or `mailto:` URL or a path; any other scheme fails the build.

### 8. Videos with a fixed width are a maximum width

**Now:** `<Video src="…" width={480} />` (77 videos) and `width={520}` (25) are centred and no wider than that width, and shrink on narrower screens. The seven videos that had controls keep them and play once instead of looping (`<Video … controls />`). All others autoplay silently on a loop, as before.

**Gatsby site:** the same 102 videos had a fixed CSS width of 480px or 520px, which did not shrink on narrow screens. The controls and looping were the same.

**Follows:** these videos fit phone screens. A new video takes `width` only when it should be shown smaller than the column.

### 9. Raw images in a chapter are centred, and shrink to fit

**Now:** an `<img>` written as raw HTML directly in a chapter's text is centred with space above and below it. One with an inline `max-width` is no wider than that and shrinks on narrow screens instead of overflowing; one with a `height` attribute scales without distortion.

**Gatsby site:** raw images were centred with no space above or below them, and an inline `max-width` replaced the site's 100% limit, so such an image could overflow a narrow screen.

**Follows:** raw images are spaced like the text around them and fit phone screens. Images inside other raw elements, such as a `figure`, are laid out by those elements.

### 10. Root-relative asset URLs use single slashes

**Now:** every root-relative URL in content has single slashes. Nine chapters referred to `/intro-to-storybook//inprogress-task-states.mp4`; they now refer to `/intro-to-storybook/inprogress-task-states.mp4`.

**Gatsby site:** the doubled slash was served as the same file.

**Follows:** the content tests reject a repeated slash in a root-relative URL, so the URL does not depend on how a host treats `//`.

## Content and markup

### 11. Headings have anchor links

**Now:** every Markdown heading in guides and chapters has an `id` and links to itself, as in the docs. The "What you'll build" heading of each guide, a raw `<h2>` in the source, is now a Markdown `##` heading, so it is styled and linked like the others.

**Gatsby site:** headings had no anchors, and "What you'll build" was a raw `<h2>`.

**Follows:** readers can link to a section of a chapter or guide. Changing a heading's text changes its anchor and breaks links to it.

### 12. Raw HTML renders like Markdown where it has a Markdown equivalent

**Now:** raw `a`, `p`, `h1` to `h5`, `ul`, `ol`, `li`, `code`, `hr` and table elements in content are rendered by the same components as the Markdown they stand for, so they are styled like the rest of the article; a raw link to a tutorial page navigates within the site. `img`, `video`, `figure`, `figcaption`, `div` and all other elements are rendered as written. Root-relative `src` and `poster` values on raw `img`, `source` and `video` elements are served under `/tutorials`. A `code` inside a raw `pre` also stays as written.

**Gatsby site:** raw HTML was passed through as written and picked up whatever the global styles gave each element.

**Follows:** converted chapters, which contain a good deal of raw HTML, look consistent. The shared components set their own classes: most of them ignore attributes such as `className` on the listed elements, and a `className` on a heading replaces its size, so those elements cannot be styled one by one. The components for `p`, `ul`, `ol`, `li`, `hr` and table elements render only their content, and the content tests reject attributes on those elements.

### 13. Markdown characters in former HTML blocks are shown literally

**Now:** text that sat inside raw HTML blocks in the source shows the same characters the Gatsby site showed. Where that text contained Markdown syntax, it is escaped in the MDX (`` \` ``, `\_`): six translated asides show literal backticks or underscores around words, as before. Content inside a `Callout` or another element is otherwise parsed as Markdown.

**Gatsby site:** Markdown was not parsed inside HTML blocks, so those characters were shown as typed.

**Follows:** the text is unchanged for readers. The escapes are listed under Follow-ups; removing them turns those words into code or emphasis, as their authors probably meant. New content can use Markdown inside `Callout`.

### 14. Language handling

**Now:**

- URLs are unchanged: the language is the `<language>` segment of a chapter's path.
- The header, footer, index page and guide pages are in English, and the document is `<html lang="en">`. On a chapter page, the chapter's title, description, out-of-date notice and body carry its language's `lang` and `dir`; Arabic chapters are right to left, with code blocks left to right inside them. The cards and the "Edit on GitHub" link after the body are outside that element: their labels are dictionary strings, English until translated, and they are laid out left to right. In the next-chapter card, the next chapter's title and description carry the chapter's `lang` and take their direction from their text, while its "Next chapter" label does not. The title and description of each entry in a guide page's table of contents, and each entry of the chapter list beside a chapter, carry the `lang` of their chapter, and a guide page's language links carry `lang` and `hrefLang`.
- Chapter-page strings come from per-language dictionaries in `lib/i18n/dictionaries`, falling back to English string by string. The "translation out of date" notices are translated for all twelve languages; the other strings are English until translated.
- Chapter metadata lists every language the chapter exists in as `hreflang` alternates, with English as `x-default`.
- Korean chapters show the Korean out-of-date notice. Three Portuguese `deploy` chapters show a description.
- An English chapter written for an older Storybook version shows a notice of its own, "This guide has not been updated to the latest version of Storybook yet", not the notice for translations.

**Gatsby site:** the same URLs and English chrome. Chapter content had no `lang`, there were no `hreflang` alternates, and Arabic chapters were wrapped in `<div style="direction: rtl">`. English chapters behind the current version (the UI Testing Handbook and the React Native intro) showed the translation notice, "This community translation has not been updated…". The Korean notice was stored under `kr` while Korean content lives under `ko`, so Korean chapters showed the English notice. The three Portuguese chapters spelt their frontmatter key `descrição:`, so they had no description.

**Follows:** adding a language means listing it in `lib/i18n/locales.ts`; nothing in `@repo/ui` or `apps/frontpage` takes a locale (shared components take a `lang` value only to mark their text's language). Translating the index, guide pages or chrome would need locale-aware URLs or strings, which this app does not have.

### 15. Draft guides and author notes

**Now:** a guide with `draft: true` is built everywhere except production (`CONTEXT=production` on Netlify): no index card, no pages and no sitemap entries there. `<Todo>` notes show only where drafts are built.

**Gatsby site:** there were no drafts. An unfinished guide lived on a branch, and its notes, in `<div class="TODO">`, showed wherever that branch was built.

**Follows:** unfinished guides can be merged and reviewed on deploy previews without reaching readers. A guide is published by removing `draft: true`, after its `Todo`s are resolved.

### 16. Every guide has a framework level

**Now:** chapters live at `<guide>/<framework>/<language>/<chapter>.mdx`, and a language directory directly under a guide fails the build.

**Gatsby site:** `/:guide/:language/:chapter/` was also supported, though no guide used it.

**Follows:** a guide about a single framework, or none, still needs one framework directory, for example `react`.

## Site

### 17. No dependency on the design-system or marketing packages

**Now:** pages are built with Tailwind, components from `@repo/ui` and, where only the tutorials need one, components of the app's own in `components/`, on current React. No package in this repository depends on `@storybook/design-system`, `@storybook/components-marketing` or `@storybook/theming`, and neither this app nor `@repo/ui` uses emotion.

**Gatsby site:** built on those packages, styled with emotion.

**Follows:** the tutorials and the main site share one design language and one implementation of each component they both use. Changes to shared components in `@repo/ui` affect both sites and are reviewed in its Storybook; the app's own components are reviewed in the app's Storybook.

### 18. Content history and "Edit on GitHub"

**Now:** the content's history before this app is in `chromaui/learnstorybook.com`, branch `project/ai-ready-ds-guide`, at commit `272c50c`. "Edit on GitHub" on each chapter and the link in the out-of-date notice open the chapter's file in `storybookjs/web` (`apps/tutorials/content/…`), and "Help us translate" opens this app's README.

**Gatsby site:** these links pointed at `chromaui/learnstorybook.com`.

**Follows:** `git log` and `git blame` in this repository start at the import; earlier history is in the old repository. Pull requests to the content go to `storybookjs/web`.

### 19. The share link uses the guide's canonical URL

**Now:** the share link at the end of each chapter shares the guide's URL with its trailing slash, `https://storybook.js.org/tutorials/<guide>/`.

**Gatsby site:** it shared `https://storybook.js.org/tutorials/<guide>`, without the slash.

**Follows:** shared links use the same URL as the guide page's canonical link.

### 20. Removed: the route-change spinner, the "Get support" links and the index tabs

**Now:** moving between pages shows no loading indicator, and the sub-navigation of guide and chapter pages has no "Get support" links. The index page has no sub-navigation: it starts with its title.

**Gatsby site:** a spinner appeared in the bottom-right corner when a page took a moment to load, and the sub-navigation of every page ended with "Get support:" links to GitHub, Discord and YouTube. The index page's sub-navigation had two tabs, Documentation and Tutorials.

**Follows:** the sub-navigation matches the main site's. The header's Docs link and the footer's Tutorials link connect the documentation and the tutorials, and the footer still links to Storybook's community channels.

### 21. Analytics load on every deploy

**Now:** Plausible (domain `storybook.js.org`, with the main site's tagged events and page-view properties) is loaded by every production build of the app, deploy previews and branch deploys included; only `next dev` leaves it out. Google Analytics is loaded on every build and in development, with the main site's measurement id, `G-MN8NJ34M7T`. Both are set up as in `apps/addon-catalog` (`app/providers.tsx` and `app/layout.tsx`).

**Gatsby site:** Plausible was loaded only on production deploys (`CONTEXT=production`), and Google Analytics only when the `GOOGLE_TAG_TRACKING_ID` environment variable was set and the build was not a deploy preview, with that variable's tracking id (`gatsby-config.js`).

**Follows:** deploy previews and branch deploys report page views to both services, as production does, and the tutorials' page views are recorded in the main site's Google Analytics property. `GOOGLE_TAG_TRACKING_ID` is no longer read. Leaving previews out would mean checking `CONTEXT`, as draft guides do.

### 22. Every page is also served as Markdown

**Now:** each chapter and guide page has a Markdown twin at its URL with `.md` in place of the trailing slash, each translation of a guide is served as one Markdown document at `/tutorials/<guide>/<framework>/<language>.md`, and `/tutorials/llms.txt` lists each guide's overview, its whole guide in every translation, and its chapters in React and English, or in its first translation where it has no React English chapters. On storybook.js.org, a page's own URL answers with its Markdown when the request accepts `text/markdown` and not `text/html` (the frontpage's middleware decides, before Netlify's cache, and sends the request on to the `.md` URL), and each page links its twin with `<link rel="alternate" type="text/markdown">`. The README's "Markdown for agents" section describes the URLs and what each document contains.

**Gatsby site:** served HTML only.

**Follows:** agents can read a chapter, or a whole guide in one request, without parsing the page, and content can point an agent at a guide's whole-guide URL. The Markdown is built from the same MDX as the pages, so a new component or raw HTML element needs a rule in `lib/markdown/convert.ts` if it should become something other than its content; the URLs, like the pages', must not change once published.

### 23. A URL in another case redirects

**Now:** page URLs are lowercase, except the region of a language: `zh-CN` and `zh-TW`. On storybook.js.org, a page or `.md` URL in any other case redirects (308) to that form: `/tutorials/intro-to-storybook/react/zh-cn/deploy/` goes to `…/react/zh-CN/deploy/`. The frontpage's middleware does this (`tutorialsCanonicalPath` in `apps/frontpage/lib/tutorials-canonical-path.ts`), because this app matches paths by exact case and its own middleware does not run behind the proxy.

**Gatsby site:** `/tutorials/intro-to-storybook/react/zh-cn/deploy/` answered with the page (200), and two code blocks printed the URL in that form.

**Follows:** old links and search results in lowercase keep working, and each page has one URL. The redirect knows the form, not the content: a content test rejects a guide, framework or chapter name with a capital letter, and a language not written `xx` or `xx-XX`. A request made directly to this app's Netlify site gets no redirect; a URL in another case is a 404 there.

## Follow-ups

1. **Issue tracker and translation thread.** The `contribute` chapters send readers to the issue tracker of `chromaui/learnstorybook.com` and to its issue #3, where translations are coordinated. Moving tutorial issues and that thread to a new home, and then updating the 56 links in those chapters, is still to do.
2. **Netlify settings.** This repository has no Netlify configuration file. The settings in the README follow from how the workspace is laid out and have not been run on Netlify from this repository. Confirm them with the deploy-preview check in the README before the proxy is pointed at the new site.
3. **Contrast on a guide colour.** White small text on the Visual Testing guide's `#129F00` has a contrast ratio of 3.51:1, below the 4.5:1 that WCAG AA requires. The colour is the guide's own, unchanged from the Gatsby site. Fixing it means changing the theme colour or the size of the text on that background.
4. **Language menu.** The language menu on a chapter lists every language of the guide. Choosing one that the current framework has no translation for lands on that framework's first English chapter, which can be the page the reader is already on. Listing only the current framework's languages would avoid this, at the cost of hiding that other translations exist.
5. **`ChapterNav` direction and spacing.** `ChapterNav` uses left-only borders and padding and sets each entry's `lang` but not its `dir`. The chapter page compensates through `className` (its sticky offset, and each title's direction taken from its text). Moving that into the component would remove the override.
6. **Known issues in the content.** These come from the source and are shown as the Gatsby site showed them:
   - `intro-to-storybook/angular/es/composite-component.mdx`, `react/ar/composite-component.mdx`, `react/ar/simple-component.mdx`, `react/de/composite-component.mdx`, `react/nl/composite-component.mdx`, `svelte/es/get-started.mdx`: an aside shows literal backticks or underscores (escaped as `` \` `` and `\_`) around words meant as code or emphasis.
   - `intro-to-storybook/react/nl/deploy.mdx`: the sentence fragment " niet moet hardcoden." stands in its own paragraph after the aside it belongs to.
   - `intro-to-storybook/{angular/es,angular/ja}/data.mdx`: one `diff` block has no title; the source wrote it `diff:title= path`, so the Gatsby site showed none.
   - `intro-to-storybook/react-native/es/using-addons.mdx`: a code title reads `omponents/Task.stories.js`, missing its first letter.
   - `ui-testing-handbook/index.mdx`: a reviewer's avatar `src` is the relative `../reviewers/rob-snow.jpg`, the only relative asset path in content. It works from the guide page's URL; `/reviewers/rob-snow.jpg` would work anywhere.
   - `intro-to-storybook/react/{ar,zh-TW}/composite-component.mdx`: the link on `@storybook/testing-react` has an empty `href` (`<a href="">`), so it points at the page itself.
   - Malformed HTML in the source that the MDX now writes well-formed, with no visible change: a stray `</p>` in `intro-to-storybook/{angular/pt,react-native/es,svelte/es,vue/pt}/get-started.mdx`, an unclosed `<p>` in an aside in `intro-to-storybook/{angular/es,angular/ja,vue/es}/using-addons.mdx`, a stray quote in a `<source>` in `intro-to-storybook/react/ko/composite-component.mdx`, and fences written `json::clipboard=false` in `intro-to-storybook/svelte/es/test.mdx` and `intro-to-storybook/vue/fr/deploy.mdx`. Nothing is left to fix in these files for this reason.
7. **The guide hero image moves the page.** `GuideHero` renders a guide's cover image without `width` and `height`, so the browser reserves no space for it until the file arrives. On a phone-width guide page, where the image sits below the hero text, everything below moves down when it loads: a layout shift of 0.15, above the 0.1 that counts as good. On desktop the image sits beside the text and the shift is 0.013. Reading the image's dimensions at build time, as `LocalImage` does for chapter images, or giving it an aspect ratio, removes the shift.
8. **Contrast in shared components.** These are below the 4.5:1 that WCAG AA requires for text of their size, and appear wherever the components are used, the docs included:

   - a `Callout` copy button's blue text: 3.75:1 on the blue callouts and 3.74:1 on the orange warning callout;
   - a `Callout` link button's white text on blue: 4.28:1;
   - the Discord and GitHub links on the 404 page (`NotFound`): 2.92:1 on white.

   Fixing them means darker text or background colours, a design decision that also changes the docs.

9. **Links in a `Callout` title can escape the safe-URL check.** The content test reads a title's links as Markdown parsers do, but the page renders titles with snarkdown, which reads some malformed links differently. A title such as `\[x](javascript:alert(1))`, one with an unclosed `(`, or one with a tab inside the scheme renders a `javascript:` link that the test does not catch. No content has a titled `Callout` yet. Checking the `href` and `src` values in `snarkdown(title)`'s output, the HTML the page actually renders, closes the gap.
10. **The Markdown title check rejects titles with Markdown characters.** `markdown.test.ts` looks for each document's heading as `# <title>` with the title as written, while the Markdown escapes `` ` ``, `_`, `*`, `[` and the `:` of a URL. A title containing one of them fails the test although its Markdown is right. No current title does. Comparing the text of the parsed heading instead fixes it.
11. **Markdown edge cases no current content reaches:**
    - a raw `<pre>` holding markup other than a single `<code>` keeps that markup, as text, inside its code block;
    - a raw `<pre>` inside a Markdown blockquote keeps the blockquote's `> ` markers inside its code block;
    - leaving out an inline `Video` or `iframe` keeps the words around it, which can leave a sentence ending "… and .";
    - a translation whose chapters are all outside the guide's `toc` gets a whole-guide document holding only its header, yet is listed in `llms.txt` and the guide's Markdown;
    - the sentence at the top of `llms.txt` says chapters are listed in React and English where the guide has them, but not that it falls back to the guide's first translation otherwise.
12. **Punctuation of the outdated-translation notice.** The notice adds a Latin full stop after its link in every language. The Japanese link text already ends with "。", so the Japanese notice ends "。."; the Chinese notices end with "." where "。" is usual. Moving the full stop into each language's link text fixes both.
13. **Faults shared with the other apps.** Found while building this app; they live outside it:
    - `fetchGithubCount` in `@repo/utils` parses the GitHub response as JSON before checking its status, and does not catch a failed request. An error response that is not JSON, or a network failure, throws in every page that awaits it: the main site's home, AI, community, recipe, release, docs and 404 pages, and the addon catalog's layout. The tutorials' header catches the error and passes a count of 0, as `fetchGithubCount` itself does for an error response it can parse.
    - The docs' "Copy markdown" button (`apps/frontpage/components/docs/copy-markdown-button.tsx`) copies whatever its request returns, an error page included, and never reports a failure. It also writes to the clipboard only after an awaited `fetch`, which Safari and iOS reject outside the click itself. Passing `ClipboardItem` a promise of the text starts the write inside the click, and a request that fails can then be reported instead of copied.
14. **The internal Markdown routes answer through the proxy.** Netlify does not run this app's middleware for requests that arrive through storybook.js.org's proxy. Negotiation by `Accept` therefore lives in the frontpage's middleware, and was confirmed on a frontpage deploy preview. The redirect of the internal `/markdown/…` routes to their `.md` URLs is still in this app's middleware, so through the proxy those routes answer with their Markdown instead of redirecting. Nothing links to them. Moving the redirect into `next.config.mjs`, which the server applies, closes the gap.
15. **Visual tests for the app's own components.** The app's Storybook is not published to Chromatic: `.github/workflows/chromatic.yml` publishes the ones of `packages/ui` and `apps/frontpage`, each to its own Chromatic project. Until this app has a project, its token among the repository's secrets and a step in that workflow, a change to how a component in `components/` looks is caught only by what its stories assert.
