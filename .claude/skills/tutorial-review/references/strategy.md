# Tutorial Strategy

## Modes

Select the mode before you do substantive work.

| Mode | When to use | Output |
|------|-------------|--------|
| `maintenance` | The chapter is sound. It needs only editorial, compliance, or formatting fixes. | Clean up style, components, frontmatter, and formatting. Run validation. |
| `improve` | The chapter works but could be clearer, better ordered, or better illustrated. | Make framing, order, explanation, and examples stronger. Keep the chapter's identity. Run validation. |
| `rewrite` | Local edits cannot fix the chapter, because its shape, framing, or scope is wrong. | Replace the chapter in full. Keep sound content. Run validation. |
| `author` | A chapter must be written, or a draft must be completed from notes. | Write it using the shape for its chapter kind. Run validation. |
| `strategy` | The user wants a plan, not edits. | Return a plan (see `SKILL.md`). Do not run validation. |

### Mode Selection Rules

- If the user names a mode ("rewrite this"), use it.
- If the request is ambiguous ("improve this", "make this better"), use `improve`.
- If diagnosis shows a chapter is weak in structure, escalate from `improve` to `rewrite`.

## Guide Anatomy

### Guide index (`index.mdx`)

The frontmatter sells the guide and sets the contract:

- `description`, `heroDescription`, `overview`: what the reader will learn. Every promise here must have a chapter that delivers it.
- `toc`: the chapter order. Only finished chapters belong here. A chapter in the `toc` ships, even if it is a stub.

The body shows what you'll build: the tools (`Badges`), an image of the result, and one or two sentences about the sample project and the path through the guide.

### Chapter kinds

Give each chapter one kind.

| Kind | Job | Shape |
|------|-----|-------|
| `intro` | Motivate the reader and set expectations. | The problem → the approach and why it works → what the guide covers and what "follow along" means → a transition to the next chapter |
| `setup` | Get the reader to a working start. | Goal → prerequisites → steps → a check that the setup works → checkpoint → transition |
| `hands-on` | Teach by doing. | Goal → why it matters (short) → steps on the sample project → the result → checkpoint → transition |
| `narrative` | Teach an approach through evidence or what we did. | Claim → evidence → takeaway: what the reader should do → an example from the sample project → transition |
| `wrap-up` | Close the loop. | What the reader built and learned → next steps and further reading |

A guide can mix `hands-on` and `narrative` chapters. If it does, the intro must say so. A `narrative` chapter that changes the sample project should still set a frontmatter `branch` or `commit`, so readers who follow along can catch up.

A **checkpoint** is a stated result plus the frontmatter `branch` or `commit` for the end of the chapter. The page layout links to that branch or commit automatically. Do not add a closing "check out this branch" line to the prose. A mid-chapter branch reference is fine when the reader needs it, for example to catch up after an optional step.

### Recommendations and evidence

Tutorials recommend. State a recommendation plainly ("We recommend…", "Write X first"). When a recommendation rests on data, give the number, what it measures, and what to do about it. A number without a takeaway is trivia. A takeaway without its evidence is an assertion.

## Guide-Level Checks

Run these for any review of more than one typo:

1. **`toc` integrity:** Every `toc` entry has a finished chapter. Report chapter files that are not in the `toc`.
2. **Promises:** Every promise in the index frontmatter, the intro, and any copy-prompt callout matches a chapter.
3. **Cross-references:** Every "next/previous chapter" and "Chapter N" reference matches the `toc` order.
4. **Fact consistency:** Counts, percentages, sample sizes, model names, product names, and spellings are the same in every chapter. Percentages state their units (relative change or percentage points).
5. **Prerequisite flow:** No later chapter depends on a step that an earlier chapter marks optional or skips.
6. **Checkpoints:** Hands-on chapters end with a stated result. The frontmatter `branch` or `commit` matches the end of the chapter. The prose does not repeat it, because the page layout links to it.
7. **Transitions:** Each chapter except the last hands off to the next one.
8. **Release readiness:** No placeholder text outside `<Todo>` ("bla bla", "TBD"), no `href: "#"` or placeholder URLs, and no stub chapter in the `toc`. `<Todo>` is hidden in production, but raw text is not.

## Intervention Thresholds

Use the smallest change that makes the tutorial materially better for the reader:

- **No structural issues, minor style problems** → `maintenance`
- **Structure is okay, but framing, order, or examples are weak** → `improve`
- **Structure is wrong for the chapter's job** → `rewrite`
- **The chapter does not exist** → `author`
- **The user wants advice, not edits** → `strategy`

### Split, merge, and reorder

- **Split** a chapter that does two jobs with no clear main one, for example a setup and a long evidence section.
- **Merge** a chapter too thin to stand alone into its neighbor.
- **Reorder** when a chapter depends on something taught later, or when cross-references keep pointing forward.

Recommend these changes in `strategy` or critique-first output. Do not restructure a guide's `toc` without asking.
