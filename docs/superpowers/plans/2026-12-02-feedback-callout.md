# Feedback callout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `feedback` variant to the shared `Callout`, with a 💬 icon, a lime and amber
animated border and fill, and lime ghost buttons.

**Architecture:** `.ui-gradient-callout` reads its border stops and fill from custom
properties; `prompt` and `feedback` set them through Tailwind arbitrary properties in
`callout.tsx`, with `dark:` variants like the other callouts. `Callout` passes its variant to
`ActionButton`, which styles every action of a feedback callout as a lime ghost button.

**Tech Stack:** React, Tailwind 3 (`ui-` prefix), Storybook 10 CSF factories with Vitest play
functions.

**Spec:** `docs/superpowers/specs/2026-12-02-feedback-callout-design.md`

## Global Constraints

- Colours exactly as the spec's Design section lists them.
- Button text contrast at least 4.5:1 in both themes (lime-800 light, lime-300 dark).
- `prompt` and every other variant render as before.
- Story tests run through the `storybook-ui` MCP server (`run-story-tests`), with a11y on.

## Review Focus

- `prompt` still has its blue-to-pink border after the CSS change (Task 1, Prompt story play).
- A copy action on a feedback callout keeps the lime style after "Copied!" (Task 1).
- `icon` replaces 💬 on a feedback callout (Task 1).
- Dark theme uses the dark stops and fill (checked by screenshot with `colorScheme: 'dark'`).
- A feedback callout in tutorial content compiles with its link action (Task 2).

---

### Task 1: The variant in `@repo/ui`

**Files:**

- Modify: `packages/ui/src/styles.css` (`.ui-gradient-callout`)
- Modify: `packages/ui/src/mdx/components/callout.tsx`
- Test: `packages/ui/src/mdx/components/callout.stories.tsx`

**Interfaces:**

- Produces: `Variant` gains `'feedback'`; `CalloutProps` unchanged otherwise.

- [ ] **Step 1: Write the failing stories**

`Prompt` gains a play: the root's computed `background-image` contains `rgb(71, 145, 255)`
and `rgb(255, 71, 133)`. New stories, each with a play:

- `Feedback` (no action): the icon span's text is `💬`; the root's `background-image`
  contains `rgb(132, 204, 22)` (lime-500) and `rgb(245, 158, 11)` (amber-500).
- `FeedbackWithLinkAction` (`href`): the link's computed `color` is `rgb(63, 98, 18)` and its
  `background-color` is `rgba(0, 0, 0, 0)`.
- `FeedbackWithCopyAction` (`copy`): the button's `color` is `rgb(63, 98, 18)`, before and
  after a click (label "Copied!").
- `FeedbackWithCustomIcon` (`icon: '📝'`): the icon span's text is `📝`.

- [ ] **Step 2: Run them, expect the feedback stories to fail**

`run-story-tests` on the five stories. Expected: `Prompt` passes, the four `Feedback*` fail.

- [ ] **Step 3: Implement**

`.ui-gradient-callout` uses `var(--callout-fill, linear-gradient(var(--callout-bg),
var(--callout-bg)))` for its padding-box layer and `var(--callout-stops, <today's three
stops>)` for its conic stops. `callout.tsx`: `feedback` in `Variant` and
`VARIANT_DEFAULT_ICON`; its classes set `--callout-fill` and `--callout-stops` (light, and
`dark:`) per the spec; `ActionButton` takes `variant` and, for `feedback`, renders both
action kinds as `variant="ghost"` with `ui-text-lime-800 hover:ui-bg-lime-600/15
dark:ui-text-lime-300 dark:hover:ui-bg-lime-300/10`.

- [ ] **Step 4: Run all story tests, lint and typecheck**

`run-story-tests` (all), `npm run lint -w @repo/ui`, `npm run typecheck -w @repo/ui`.
Expected: all stories pass; no new a11y violation; lint and types clean. Screenshot the
`Feedback*` stories in light and dark.

- [ ] **Step 5: Commit**

### Task 2: Tutorials

**Files:**

- Modify: `apps/tutorials/README.md` (Callout `variant` list and examples)
- Test: `apps/tutorials/lib/mdx/compile.test.tsx`

- [ ] **Step 1: Write the test** `a feedback callout keeps its link action`: compiling
      `<Callout variant="feedback" action={{ label: 'Share feedback', href: 'https://example.com/f' }}>Text.</Callout>`
      gives a callout with `variant: 'feedback'` and action
      `{ label: 'Share feedback', href: 'https://example.com/f', event: 'TutorialCalloutAction' }`.
- [ ] **Step 2: Run it** (`npx vitest run lib/mdx/compile.test.tsx` in `apps/tutorials`).
      Expected: PASS (variants pass through); it pins that behaviour.
- [ ] **Step 3: README:** `feedback` joins the variants that come with an icon, with an
      example using a link action.
- [ ] **Step 4: Run the tutorials suite, lint, typecheck.** Expected: all pass.
- [ ] **Step 5: Commit and push.**
