'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
} from 'react';
import { cn } from '../cn';

export interface AnnotationProps
  extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** The text being annotated. */
  children: ReactNode;
  /**
   * The annotation. Shown in a tooltip on hover and keyboard focus, and
   * rendered visually hidden right after `children` so assistive technologies
   * read it inline, without having to open the tooltip.
   */
  tooltip: ReactNode;
}

/**
 * The annotated text, as the tooltip's trigger. Radix describes its trigger
 * with the tooltip through aria-describedby and keeps doing so when asked not
 * to, so this drops the attribute: the visually hidden span already carries
 * the annotation, and screen readers would otherwise hear it twice.
 */
const AnnotatedText = forwardRef<
  HTMLSpanElement,
  ComponentPropsWithoutRef<'span'>
>(function AnnotatedText(
  { 'aria-describedby': _describedByTooltip, ...props },
  ref,
) {
  return <span ref={ref} {...props} />;
});

/**
 * Inline text with a dashed underline, like an abbreviation, that `tooltip`
 * explains. Sighted users get the explanation in a tooltip on hover or focus;
 * screen readers get it inline from a visually hidden span, which is why the
 * tooltip bubble itself is hidden from them.
 */
export function Annotation({
  children,
  tooltip,
  className,
  ...props
}: AnnotationProps): JSX.Element {
  return (
    <TooltipPrimitive.Provider delayDuration={200}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          <AnnotatedText
            className={cn(
              'ui-cursor-help ui-rounded-sm ui-underline ui-decoration-slate-400 ui-decoration-dashed ui-decoration-1 ui-underline-offset-[3px] ui-transition-colors hover:ui-decoration-blue-500 dark:ui-decoration-slate-500 dark:hover:ui-decoration-blue-500',
              'ui-outline-none focus-visible:ui-decoration-blue-500 focus-visible:ui-outline focus-visible:ui-outline-2 focus-visible:ui-outline-offset-2 focus-visible:ui-outline-blue-500',
              className,
            )}
            tabIndex={0}
            {...props}
          >
            {children}
            <span className="ui-sr-only"> ({tooltip})</span>
          </AnnotatedText>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            aria-hidden
            className={cn(
              'ui-z-50 ui-max-w-xs ui-select-none ui-rounded-md ui-bg-white ui-px-3 ui-py-2 ui-text-sm ui-leading-5 ui-text-slate-800 ui-shadow-md dark:ui-bg-slate-800 dark:ui-text-slate-200',
              'data-[side=bottom]:ui-animate-slideUpAndFade data-[side=left]:ui-animate-slideRightAndFade data-[side=right]:ui-animate-slideLeftAndFade data-[side=top]:ui-animate-slideDownAndFade motion-reduce:ui-animate-none',
            )}
            collisionPadding={8}
            side="top"
            sideOffset={6}
          >
            {tooltip}
            <TooltipPrimitive.Arrow className="ui-fill-white dark:ui-fill-slate-800" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
