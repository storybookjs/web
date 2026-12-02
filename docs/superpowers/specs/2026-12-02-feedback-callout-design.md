# Feedback callout

A `feedback` variant of `Callout` (`packages/ui/src/mdx/components/callout.tsx`), for content
that asks readers to say how a guide or page is working for them.

## Intent

Authors place a feedback request where they want reader input, with their own wording and
their own link. It has to be recognisable as a feedback request without drawing more
attention than the text around it, and it must not read as a warning (orange) or as the AI
prompt callout (blue to pink).

## Goals, non-goals, anti-goals

- Goal: one new variant in the shared `Callout`, so the docs and the tutorials both get it.
- Goal: the docs footer's "Was this page useful?" widget
  (`apps/frontpage/components/docs/footer`) takes the same look, so every request for
  feedback reads alike.
- Non-goal: a default action or destination. Authors write the action
  (`action={{ label: 'Share feedback', href: '…' }}`); its label and link vary by page. The
  tutorials' automatic "Copy prompt" action stays specific to `prompt`.
- Anti-goal: a filled or animated surface that competes with the content.
- Anti-goal: a button whose text fails WCAG AA contrast (4.5:1), or an outline under 3:1, in
  either theme.

## Approaches

- **Chosen:** an outline and a button colour, on the page's own background. The variant is a
  border class on `Callout`; `Callout` gives its action button the feedback colour when its
  variant is `feedback`.
- A new shared `Button` variant for the teal button: widens `Button`'s API for one caller.

## Design

- **Name:** `variant="feedback"`.
- **Icon:** 💬 by default; `icon` replaces it, as for the other variants.
- **Outline:** 1px, teal-600 `#0d9488` in light (3.7:1 on white), teal-500 `#14b8a6` in dark
  (7:1 or more on the dark page backgrounds). No background: the page shows through.
- **Dark mode:** switches the same way as the other callouts' `dark:` styles.
- **Button:** every action on a feedback callout, link or copy, is a ghost button: text
  teal-700 `#0f766e` in light (5.5:1 on white), teal-400 `#2dd4bf` in dark (about 10:1);
  hover background teal-600 at 10% in light, teal-400 at 10% in dark. A link fits its label,
  as a copy button does, also when it sits below the text on narrow screens. Other variants'
  buttons are unchanged.
- **Docs footer:** the widget's pill takes the same outline, with no background (the docs
  app's own `dark:` switch applies). Its 👍/👎 buttons highlight in teal-100, or teal-400 at
  15% in dark, instead of blue. Its form's text box has the outline colour and no
  background, "Send feedback" is the teal ghost button, and the "View on Github" link after
  sending is teal-700 (teal-400 in dark). The "Edit on Github" pill beside it is unchanged.
- **Markdown:** unchanged. Callouts already convert to quotes, without their variant.
- **Documentation:** the tutorials README lists `feedback` among the variants that come with
  an icon, with an example that has a link action.
- **Stories:** the variant alone, with a link action, with a copy action and on a phone; the
  docs footer closed, after a reaction and in dark. They pass the a11y checks.

## Left to the builder

Class and custom property names, and how `Callout` hands its variant to its action button.
