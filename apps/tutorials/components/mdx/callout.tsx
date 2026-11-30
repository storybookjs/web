import type { ComponentProps } from 'react';
import { mdxComponents } from '@repo/ui';
import { textContent } from './text-content';

type CalloutProps = ComponentProps<typeof mdxComponents.Callout>;

/** The analytics event every callout action in tutorial content sends */
export const calloutEvent = 'TutorialCalloutAction';

/** A callout action as authors write it: the app supplies the event */
export type TutorialCalloutAction =
  | { label: string; copy: string; labelOnSuccess?: string | null }
  | { label: string; href: string };

type TutorialCalloutProps = Omit<CalloutProps, 'action'> & {
  action?: TutorialCalloutAction;
};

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
  let resolved: CalloutProps['action'];
  if (action) {
    resolved = { ...action, event: calloutEvent };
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
