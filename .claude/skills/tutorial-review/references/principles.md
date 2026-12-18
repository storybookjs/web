# Tutorial Principles

## North Star

A good tutorial gets the reader from "I want to learn X" to "I have done X, and I know why it works" in the shortest path that still teaches. Every edit should make that path shorter, clearer, or more reliable.

Tutorials are opinionated. They pick one path and recommend it. They say "we" and tell what we did with the sample project. That point of view is a feature. Do not edit it into neutral reference prose.

## The Two Readers

Every tutorial has two readers:

1. **Developers** who follow along, or who read to learn the approach.
2. **Agents** that read the Markdown version of each chapter. Readers often pass a chapter's `.md` URL to a coding agent to do the work for them.

The Markdown conversion leaves out `Video`, `Todo`, `NewsletterForm`, `iframe`, and `video`. Anything the reader must know has to be in the prose, not only in a video or an image. A video can show a step. The text must also say it.

Write for the human first. Structure for both.

## Quality Dimensions

These are ordered from structural to surface. Fix the top of the list before you polish the bottom.

### 1. Intent Clarity

The guide index says what the reader will build and learn. Each chapter states its goal in the first one or two sentences.

### 2. Audience Fit

The tutorial assumes the right prior knowledge. It does not explain web basics. It does explain Storybook behavior and the tutorial's own terms (for example, a name for an eval metric) the first time they appear.

### 3. Guide Coherence

The chapters work as one path:

- The order makes sense, and each chapter builds on the one before.
- Facts, numbers, names, and commands are the same in every chapter.
- Cross-references ("in the next chapter") match the `toc` order.
- The guide index and intro promise only what the chapters deliver.
- The reader knows from the start what "follow along" means. In some chapters they do steps. In others they read what we did.

### 4. Information Shape

Each chapter follows the shape for its kind (see `strategy.md`). Narrative and evidence lead to a clear takeaway. Steps lead to a stated result.

### 5. Conceptual Clarity

Abstract claims are grounded in the sample project. The reader builds a mental model, not only a list of steps. Evidence (data, eval results) is tied to what the reader should do with it.

### 6. Follow-Along Usability

A reader who follows along can finish without guessing:

- Commands work as written for the sample project (package manager, paths, branch names).
- Prerequisites come before the steps that need them. A step marked "optional" is not needed by a later chapter.
- Each hands-on chapter ends with a checkpoint: a stated result, and a frontmatter `branch` or `commit` that matches it. The page layout links to that branch or commit, so the prose does not repeat it.

### 7. Example Quality

Examples come from the sample project, not `foo`/`bar`. File names, imports, and component names agree with each other and with the code repository. Readers copy and paste examples, so they must be complete enough to work.

### 8. Economy

Every sentence earns its place. Cut filler, repetition, and throat-clearing. A casual tone is not a license for padding.
