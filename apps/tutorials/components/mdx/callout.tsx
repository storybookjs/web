import type { ComponentProps } from 'react';
import { mdxComponents } from '@repo/ui';
import { isSafeUrl } from '../../lib/mdx/safe-url';
import { textContent } from './text-content';

type CalloutProps = ComponentProps<typeof mdxComponents.Callout>;
type CalloutAction = NonNullable<CalloutProps['action']>;

/** The analytics event every callout action in tutorial content sends */
export const calloutEvent = 'TutorialCalloutAction';

/** A callout action as authors write it: the app supplies the event */
export type TutorialCalloutAction =
  | { label: string; copy: string; labelOnSuccess?: string | null }
  | { label: string; href: string };

type TutorialCalloutProps = Omit<CalloutProps, 'action'> & {
  action?: TutorialCalloutAction;
};

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value !== '';

/**
 * The action `Callout` renders for an author's action: exactly the fields of
 * a copy or a link action, with the tutorials' event. Content is not
 * type-checked, so an action that could not work, or a link that could run
 * script, throws, naming the problem.
 */
function toCalloutAction(action: TutorialCalloutAction): CalloutAction {
  const { label, copy, href, labelOnSuccess } = action as Partial<
    Record<'label' | 'copy' | 'href' | 'labelOnSuccess', unknown>
  >;
  if (isText(label)) {
    if (isText(copy) && href === undefined) {
      if (labelOnSuccess === undefined) {
        return { label, copy, event: calloutEvent };
      }
      if (typeof labelOnSuccess === 'string' || labelOnSuccess === null) {
        return { label, copy, labelOnSuccess, event: calloutEvent };
      }
    }
    if (isText(href) && copy === undefined && isSafeUrl(href)) {
      return { label, href, event: calloutEvent };
    }
  }
  throw new Error(
    `Callout action needs a non-empty label and exactly one of copy or href; labelOnSuccess, if given, must be text, and href must be a path or an http:, https: or mailto: URL; got ${JSON.stringify(action)}`,
  );
}

/**
 * A callout in tutorial content. Its action, if any, sends the tutorials'
 * callout event. A `prompt` callout without an action gets a "Copy prompt"
 * button that copies the callout's text.
 */
export function TutorialCallout({
  action,
  children,
  ...rest
}: TutorialCalloutProps) {
  let resolved: CalloutAction | undefined;
  if (action) {
    resolved = toCalloutAction(action);
  } else if (rest.variant === 'prompt') {
    resolved = {
      label: 'Copy prompt',
      copy: textContent(children),
      event: calloutEvent,
    };
  }

  return (
    <mdxComponents.Callout {...rest} action={resolved}>
      {children}
    </mdxComponents.Callout>
  );
}
