---
name: tutorial-review
description: Review, improve, rewrite, author, or plan Storybook tutorial content in apps/tutorials/content. Use this when asked to review a guide or chapter, improve or rewrite tutorial content, draft a new chapter, or advise on a guide's structure.
metadata:
  internal: true
---

# Tutorial Review

## Scope

This skill applies to tutorial content in `apps/tutorials/content/`: guide index files (`<guide>/index.mdx`) and chapter files (`<guide>/<framework>/<language>/<chapter>.mdx`). Do not use it for app code, components, or stories.

## Use a Light Touch When

- The request is a typo or grammar fix that does not need a full diagnosis.
- The chapter is sound and needs only editorial cleanup.

## Reference Files

Load these in order, only as needed:

| File | Owns | When to load |
|------|------|--------------|
| `references/principles.md` | North star, the two readers, quality dimensions | Always. Read first. |
| `references/strategy.md` | Modes, guide and chapter anatomy, guide-level checks, intervention thresholds | Always. Read second. |
| `references/antipatterns.md` | Diagnosis patterns and fixes | When you diagnose a weak or confusing draft |
| `references/style.md` | Voice, tone, components, frontmatter, links, formatting | In `maintenance` mode, or as the last pass of an edit mode |

This file owns the workflow and handoffs only.

## Workflow

Steps 1–4 are diagnosis. Steps 5–7 are action.

### 1. Find the requested outcome

| Request pattern | Mode |
|-----------------|------|
| "Fix typos, links, callouts, formatting" | `maintenance` |
| "Make this clearer", "improve this chapter" | `improve` |
| "This chapter is a mess; rewrite it" | `rewrite` |
| "Draft a chapter on X" | `author` |
| "How should this guide be structured?" | `strategy` |
| "Review this" (no detail) | **hybrid**. See below. |

**Hybrid:**
- A review of a whole guide, or of a draft with stubs or open TODOs → critique-first. Lead with the diagnosis and ask before you edit.
- A review of one finished chapter that needs cleanup → improve-first. Lead with edits.

When the request is ambiguous, use `improve`, not `maintenance`.

### 2. Read the guide, not only the chapter

Cross-chapter problems are the most common serious problems in tutorials. They are invisible from one file. For any mode except a light-touch fix:

1. Read the guide's `index.mdx`: frontmatter (`overview`, `heroDescription`, `toc`), and the "What you'll build" section.
2. Read every chapter in the `toc`, in order, for the framework and language in scope.
3. Note chapter files that exist but are not in the `toc`. They have no place in the guide's navigation.

### 3. Classify each chapter and diagnose

Give each chapter one kind from `references/strategy.md`: `intro`, `setup`, `hands-on`, `narrative`, or `wrap-up`.

Evaluate the work against the quality dimensions in `references/principles.md`, in order. Then run the guide-level checks in `references/strategy.md`. If the draft looks weak, load `references/antipatterns.md`.

### 4. Choose the intervention level

Use the thresholds in `references/strategy.md`.

**Hard rule:** When a chapter is weak in structure, do not stop at sentence-level edits. Reorder, split, merge, replace examples, or rewrite.

**Facts rule:** Do not choose between conflicting facts (numbers, counts, names, commands) yourself. Report the conflict and ask which value is correct. You can fix spelling variants of a name without asking. Choose the form most chapters use, and say which one you chose.

### 5. Improve or plan

- **`maintenance`:** Make editorial and compliance fixes. Use `references/style.md` as the main guide.
- **`improve`:** Make framing, order, explanation, and examples stronger. Keep the chapter's identity and the author's voice.
- **`rewrite`:** Replace the chapter in full. Keep sound content. Restructure or discard the rest.
- **`author`:** Write the chapter from scratch. Use the shape for its chapter kind.
- **`strategy`:** Return a plan. Do not edit files or run validation. Include:
  - Audience and what they will build or learn
  - Chapter list with the kind and goal of each chapter
  - Split, merge, or reorder recommendations
  - Content worth keeping

### 6. Apply the style

For edit modes, load `references/style.md` if it is not loaded yet, and apply it. This step always comes after the structural and editorial work. It is never the first pass.

### 7. Validate

For edit modes only, from `apps/tutorials`:

```bash
npx vitest run content.test.ts markdown.test.ts
```

These tests check frontmatter, links, assets, components, and conversion to Markdown. If a test fails, find out whether it also fails without your changes before you report it or fix it. Report failures that existed before your changes, and do not fix them unless asked.

Do not run validation in `strategy` mode or when you edited no files.

## Handoffs

- **PRs:** Do not create a PR unless the user asks for one.
- **Translations:** Edit only the framework and language in scope. If you change an `en` chapter that has translations, tell the user which translations may now be out of date.
- **Code repository:** A chapter's `branch` or `commit` points to the guide's code repository (`codeGithubUrl`). You usually cannot see that repository. If the prose and the frontmatter `branch` or `commit` may not match, report it. Do not guess.
