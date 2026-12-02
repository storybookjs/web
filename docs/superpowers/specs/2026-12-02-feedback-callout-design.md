# Feedback callout

A `feedback` variant of `Callout` (`packages/ui/src/mdx/components/callout.tsx`), for content
that asks readers to say how a guide or page is working for them.

## Intent

Authors place a feedback request where they want reader input, with their own wording and
their own link. It has to stand out from the other callouts at a glance in both themes, and
it must not read as a warning (orange) or as the AI prompt callout (blue to pink).

## Goals, non-goals, anti-goals

- Goal: one new variant in the shared `Callout`, so the docs and the tutorials both get it.
- Goal: the docs footer's "Was this page useful?" widget
  (`apps/frontpage/components/docs/footer`) takes the same look, so every request for
  feedback reads alike.
- Non-goal: a default action or destination. Authors write the action
  (`action={{ label: 'Share feedback', href: '…' }}`); its label and link vary by page. The
  tutorials' automatic "Copy prompt" action stays specific to `prompt`.
- Anti-goal: a button whose text fails WCAG AA contrast (4.5:1) in either theme.

## Approaches

- **Chosen:** the AI callout's animated gradient border (`.ui-gradient-callout` in
  `packages/ui/src/styles.css`) takes its border colours and its fill from CSS custom
  properties. `prompt` sets today's values, so it looks the same; `feedback` sets its own.
- A second copy of the rule for `feedback`: two animated-border rules to keep in step.
- For the button, a new shared `Button` variant: widens `Button`'s API for one caller.
  Instead, `Callout` gives its action button the feedback style when its variant is
  `feedback`.

## Design

- **Name:** `variant="feedback"`.
- **Icon:** 💬 by default; `icon` replaces it, as for the other variants.
- **Border:** 1px, the same rotating conic gradient and 8s period as `prompt`. Stops: lime-500
  `#84cc16` → amber-500 `#f59e0b` → lime-500 in light; lime-400 `#a3e635` → amber-400
  `#fbbf24` → lime-400 in dark.
- **Fill:** light: `linear-gradient(120deg, #ecfccb, #fef3c7)` (lime-100 to amber-100). Dark:
  slate-900 `#0f172a` under `linear-gradient(120deg, rgb(163 230 53 / 0.1), rgb(251 191 36 / 0.1))`.
- **Dark mode:** switches the same way as the other callouts' `dark:` styles.
- **Button:** every action on a feedback callout, link or copy, is a ghost button: text
  lime-800 `#3f6212` in light (6.4:1 on the fill), lime-300 `#bef264` in dark (11:1); hover
  background lime-600 at 15% in light, lime-300 at 10% in dark. Other variants' buttons are
  unchanged.
- **Docs footer:** the widget's pill takes the callout's border and fill (the docs app's own
  `dark:` switch applies). Its 👍/👎 buttons highlight in lime-200, or lime-300 at 15% in
  dark, instead of blue. Its form's text box has a lime-300 border over white at 70%
  (lime-300 at 30% over slate-950 at 60% in dark), "Send feedback" is the lime ghost
  button, and the "View on Github" link after sending is lime-800 (lime-300 in dark). The
  "Edit on Github" pill beside it is unchanged.
- **Markdown:** unchanged. Callouts already convert to quotes, without their variant.
- **Documentation:** the tutorials README lists `feedback` among the variants that come with
  an icon, with an example that has a link action.
- **Stories:** the variant alone, with a link action and with a copy action, in both themes.
  They pass the a11y checks.

## Left to the builder

Class and custom property names, and how `Callout` hands its variant to its action button.
