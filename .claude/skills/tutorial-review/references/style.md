# Tutorial Style

This file owns voice, tone, components, frontmatter, links, and formatting for tutorial content. It does not own chapter kinds or intervention logic. Those belong in `strategy.md`.

Rules marked `[test]` are checked by `content.test.ts` or `markdown.test.ts`.

## Voice and Tone

### Point of View

- "We" is the narrator: the authors who built the sample project and ran the experiments. "We built…", "We recommend…", "Let's add…".
- "You" is the reader: "You can now…", "Run this command".
- Do not use "I", or "the user" for the reader.

### Tone

- Casual and direct, like a colleague showing you how they did it.
- Opinionated. State recommendations plainly. Do not hedge a recommendation the evidence supports.
- Some enthusiasm is fine ("That's great news"). Do not let it replace substance.
- Opinionated headings are good: "Agents don't explore every story" beats "Story exploration".

### What stays strict

- Active voice.
- Imperative mood for steps: "Run", "Add", "Create".
- No minimizing words: "simply", "just", "easily", "obviously".
- No hype words without evidence: "perfect", "best-in-class", "state-of-the-art".
- Define terms on first use in the guide. Use one name for each thing.
- Paragraphs of 2–4 sentences. Intros of 1–2 sentences.
- Contractions are fine, except in warnings where precision matters.

### Numbers and claims

- Give each number its unit, and say what it measures. Say whether a percentage is a relative change or percentage points.
- Show significance with `<Annotation tooltip="p = 0.006">14.2%</Annotation>`. Do not put p-values in the prose.
- Use the same count, sample size, and model name in every chapter.
- Use "runs" for agent runs and "prompts" for the distinct tasks. Do not mix them up.

### Introducing examples

- Give a sentence of context before a code block: why, then how.
- End the lead-in with a colon when the code block follows directly.

## Headings

- The H1 comes from the frontmatter `title`. Never use `#` in the body. (A `#` inside a code fence is fine.)
- H2 and H3 use sentence case.
- Do not skip heading levels.
- Guide index files must not contain a raw `<h2>`. `[test]`

## Links

- **Other tutorial pages:** root-relative, with no file extension: `[previous chapter](/ai-ready-design-systems/universal/en/documentation/)`. The app resolves only root-relative links. Relative links like `./documentation.mdx` pass through unchanged and break. Internal links must point to an existing guide or chapter. `[test]`
- **Storybook docs and other sites:** full `https://` URLs.
- **Assets:** root-relative paths to files in `apps/tutorials/public/`, for example `/ai-ready-design-systems/docgen/debugger.png`. Assets must exist, except in draft guides. `[test]`
- No bare URLs in prose.
- URLs use only `http`, `https`, or `mailto`, or have no scheme. `[test]`

## Lists

- Use `-` for unordered lists, not `*`. Prettier does not format `.mdx` files here, so fix this by hand.

## Inline Formatting

- Backticks for file paths, commands, component names, prop names, story names, tags, and config keys.
- Bold for UI labels (**Manage**, **Collaborate**) and for occasional emphasis.

## Components

Content may use only components in the tutorials component map (`apps/tutorials/lib/mdx/compile.tsx`). `[test]`

### Callout

Specify `variant` on new callouts:

| Variant | Use |
|---------|-----|
| `info` | Tips and extra context. Optional icon: 💡 tip, ℹ️ context. |
| `warning` | Things that break or surprise. |
| `prompt` | A prompt for the reader to give their agent. It gets a **Copy prompt** button automatically. |
| `feedback` | A request for feedback, such as an RFC. Use an `action` with an `href`. |

- `action` is `{ label, copy }` or `{ label, href }`, never both. An `href` must be a path or an `http`, `https`, or `mailto` URL. `[test]`
- Callout titles contain no HTML. `[test]`
- Older guides use bare `<Callout>` with an emoji. Do not convert those unless asked.

### Todo

`<Todo>` holds notes to authors. It renders only outside production and is left out of the Markdown version. Keep all draft notes inside it.

### Annotation

`<Annotation tooltip="…">text</Annotation>` adds a tooltip that screen readers also read. Use it for statistical detail such as p-values.

### Video

`<Video src="…" />`. Videos are left out of the Markdown version, so the prose must carry the step. A video keeps a fixed width or has `controls`. The test counts every video, so a new video changes the expected counts. `[test]`

### Badges

`<Badges>` with `<Badge>` children list the tools on the guide index ("What you'll build").

### Images and figures

- Markdown images `![alt](/path.png)`, or `<figure>` with `<img>` and `<figcaption>`.
- Give every informative image real alt text. Use `alt=""` only for decorative images.
- Raw `p`, list, rule, and table elements carry no attributes. `[test]`

## Code Fences

- Give a fence a `title="path/to/file"` when the reader creates or edits that file.
- Use `diff` to show edits to existing code. A `diff` block copies as the resulting file.
- For package manager variants, write consecutive fences with a quoted `packageManager="npm"`, `"pnpm"`, or `"yarn"`. The app groups them into tabs. `[test]`
- Commands must match the sample project. If the project uses `pnpm`, CI examples must not run `npm ci`.

## Content Runs No Code

- No `import` or `export` statements in content. `[test]`
- MDX expressions are allowed only as comments (`{/* … */}`) and attribute values. `[test]`
- Template strings in attribute values may use only `${host}`. `[test]`

## Frontmatter

The schemas are strict: an unknown key fails. `[test]`

**Guide index:** `title`, `description`, `heroDescription`, `overview`, `order`, `themeColor`, `toc`, and optional fields such as `themeGradientName`, `isNew`, `coverImagePath`, `thumbImagePath`, `codeGithubUrl`, `authors`, `contributors`, `twitterShareText`, and `draft`. Cover and thumbnail images must exist. `[test]`

**Chapter:**

```yaml
---
title: 'Get started with AI in Storybook'
tocTitle: 'Get started'
description: 'Set up Storybook MCP and skills to provide context to your coding agents.'
branch: ai-ready-ds-guide/after-agentic-setup
---
```

- `tocTitle` is the short title in the table of contents. Omit it when it equals `title`.
- Set `commit` or `branch` to the code repository state at the end of the chapter, never both. Quote a `commit`, because YAML reads some hashes as numbers. `[test]`
- The page layout links to the chapter's `branch` or `commit`. Do not repeat it in the prose at the end of the chapter.
- Use `commit` or `branch` only in guides with a `codeGithubUrl`. `[test]`
- Follow the quoting style of the file you edit. Most tutorial frontmatter uses single quotes.

## Block JSX Elements

For block elements such as `<Callout>`, `<figure>`, and `<details>`:

- Put a blank line before and after the element.
- Short, one-line content can stay on the same line as the tags: `<Callout variant="info">Text.</Callout>`.
- For multi-line content, put a blank line after the opening tag and before the closing tag. Do not indent the content.
