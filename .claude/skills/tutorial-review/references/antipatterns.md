# Tutorial Antipatterns

Each antipattern has the problem, how to recognize it, and the fix.

## Guide-Level

### 1. Unclear "Follow Along"

**Problem:** The guide says "follow along", but only some chapters give the reader steps. Others describe what we did and stop.

**Recognize it:** Hands-on and narrative chapters are mixed, and the intro does not say which is which. Chapters change the sample project but have no frontmatter `branch` or `commit`.

**Fix:** Make the chapter hands-on, or state in the intro that it is narrative. In both cases, set the chapter's frontmatter `branch` or `commit` so readers can catch up. The page layout links to it, so do not repeat it in the prose.

### 2. Facts That Disagree

**Problem:** A number, count, name, or command differs between chapters. Readers who trust the evidence lose that trust.

**Recognize it:** "Five prompts" in one chapter and "six workflows" in another. "Mealdrop" and "MealDrop". A percentage given as 0.3% in one place and 0.2% in another.

**Fix:** List every conflict with file and line. Ask which value is correct. Fix spelling variants to the form most chapters use.

### 3. Optional Step That Is Required

**Problem:** A step is marked optional, but a later chapter depends on its result.

**Recognize it:** A later chapter edits files, stories, or config that only the optional step creates.

**Fix:** Make the step required, or tell readers who skip it which branch to check out.

### 4. Stale Cross-References

**Problem:** "As we'll see in the next chapter" points to a chapter that now comes earlier, or to one that does not exist.

**Recognize it:** Compare every chapter reference with the `toc` order.

**Fix:** Correct the direction. Link with a root-relative URL (see `style.md`).

### 5. Broken Promises

**Problem:** The index frontmatter, the intro, or a copy-prompt callout promises content that no chapter delivers.

**Recognize it:** Compare `overview`, `heroDescription`, "What's in this guide", and prompt text with the `toc`.

**Fix:** Remove the promise or write the chapter. Ask which.

### 6. Stub Chapter in the `toc`

**Problem:** A chapter in the `toc` has placeholder text outside `<Todo>`. It ships to production.

**Recognize it:** "bla bla", notes to the author, bullet-list outlines, or names of colleagues to ask.

**Fix:** Remove the chapter from the `toc` until it is done, or wrap the notes in `<Todo>`. This is a blocker.

## Chapter-Level

### 7. Evidence Without a Takeaway

**Problem:** A chapter presents numbers but never says what the reader should do about them.

**Recognize it:** Paragraphs of percentages and p-values with no "so write X" or "we recommend Y".

**Fix:** Lead with the takeaway, then give the evidence. Put the recommendation in the heading when you can ("Write when-to-use guidance first").

### 8. Background-First Opening

**Problem:** The chapter opens with history or motivation before it says what the reader will do or learn.

**Recognize it:** The first paragraph talks about the industry or the problem in the abstract.

**Fix:** Open with the chapter's goal. Keep motivation short and tie it to the sample project. Exception: an `intro` chapter can lead with motivation, but it must still say what the guide covers before the evidence.

### 9. Information Only in Media

**Problem:** A step or fact lives only in a video or image. Agents reading the Markdown version never see it, and neither do readers who skip the media.

**Recognize it:** "As shown in the video" or a screenshot with no text equivalent. Images with `alt=""` that carry information.

**Fix:** State the step or fact in prose. Give informative images real alt text.

### 10. Steps Buried in Narrative

**Problem:** The reader must dig the actions out of explanatory paragraphs.

**Recognize it:** Commands or edits appear mid-paragraph. Explanation sits between steps that belong together.

**Fix:** Separate the explanation from the steps. Put the steps in order, each with its command or code.

### 11. Buried Result

**Problem:** The steps end with no statement of what the reader now has.

**Recognize it:** The chapter ends on its last command.

**Fix:** State the result ("You should now see…"). Show it with a screenshot or terminal output when that helps. Make sure the frontmatter `branch` or `commit` matches this result.

### 12. Weak or Mismatched Examples

**Problem:** Examples are generic, or their parts disagree: the file name, the import path, and the heading name three different things.

**Recognize it:** `foo`/`bar` names, unused imports, references to files the reader has not seen ("as in the README").

**Fix:** Use the sample project's real names. Make file names, imports, and identifiers agree. Remove unused imports.

### 13. Edge Cases Before the Default Path

**Problem:** Alternatives and special cases interrupt the main path.

**Recognize it:** "If you want to do this for another agent later…" in the middle of the setup steps.

**Fix:** Finish the main path first. Move alternatives to a callout or to the end of the section.

### 14. Late Term Definition

**Problem:** A term is used before it is defined, or two names are used for one thing.

**Recognize it:** "Our DS misuse judge" appears in one chapter, and "an LLM judge" in another. A metric name appears before its definition.

**Fix:** Define the term the first time it appears in the guide. Use one name everywhere.

### 15. Polishing When the Shape Is Wrong

**Problem:** Sentence edits on a chapter whose structure does not serve its job. The chapter gets cleaner but no more useful.

**Recognize it:** After a prose pass, the chapter still does not do its job.

**Fix:** Diagnose the chapter's kind and shape. Restructure or rewrite.
