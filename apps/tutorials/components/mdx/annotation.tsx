'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
} from 'react';
import { cn } from '@repo/utils';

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
              'cursor-help rounded-sm underline decoration-slate-400 decoration-dashed decoration-1 underline-offset-[3px] transition-colors hover:decoration-blue-500 dark:decoration-slate-500 dark:hover:decoration-blue-500',
              'outline-none focus-visible:decoration-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:focus-visible:decoration-blue-500',
              className,
            )}
            tabIndex={0}
            {...props}
          >
            {children}
            <span className="sr-only"> ({tooltip})</span>
          </AnnotatedText>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            aria-hidden
            className={cn(
              'z-50 max-w-xs select-none rounded-md bg-white px-3 py-2 text-sm leading-5 text-slate-800 shadow-md dark:bg-slate-800 dark:text-slate-200',
              'data-[side=bottom]:animate-slideUpAndFade data-[side=left]:animate-slideRightAndFade data-[side=right]:animate-slideLeftAndFade data-[side=top]:animate-slideDownAndFade motion-reduce:animate-none',
            )}
            collisionPadding={8}
            side="top"
            sideOffset={6}
          >
            {tooltip}
            <TooltipPrimitive.Arrow className="fill-white dark:fill-slate-800" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
