'use client';

import { useAnalytics } from '@repo/utils/analytics';
import { CheckIcon, CopyIcon, WandIcon } from '@storybook/icons';
import copyToClipboard from 'copy-to-clipboard';
import { type FC, type ReactNode, useEffect, useRef, useState } from 'react';
import snarkdown from 'snarkdown';
import { Button, buttonVariants } from '../../button';
import { cn } from '../../cn';

export type ActionIconName = 'copy' | 'check';

const ACTION_ICONS: Record<ActionIconName, ReactNode> = {
  copy: <CopyIcon />,
  check: <CheckIcon />,
};

type Variant =
  | 'neutral'
  | 'positive'
  | 'prompt'
  | 'info'
  | 'warning'
  | 'feedback';

const VARIANT_DEFAULT_ICON: Partial<Record<Variant, string | ReactNode>> = {
  info: 'ℹ️',
  prompt: <WandIcon size={20} />,
  warning: '⚠️',
  feedback: '💬',
};

/** The colours of a feedback callout's action, in place of the default blue */
const FEEDBACK_ACTION_CLASSES =
  'ui-text-lime-800 hover:ui-bg-lime-600/15 dark:ui-text-lime-300 dark:hover:ui-bg-lime-300/10';

interface ActionBase {
  label: string;
  icon?: ActionIconName | null;
  event: string;
}

const SUCCESS_LABEL_DURATION_MS = 2000;

type CopyAction = ActionBase & {
  copy: string;
  labelOnSuccess?: string | null;
  iconOnSuccess?: ActionIconName | null;
  href?: never;
};

type LinkAction = ActionBase & {
  href: string;
  copy?: never;
};

export type CalloutAction = CopyAction | LinkAction;

const isCopyAction = (action: CalloutAction): action is CopyAction =>
  Boolean(action.copy);

const isLinkAction = (action: CalloutAction): action is LinkAction =>
  Boolean(action.href);

const ActionButton: FC<{ action: CalloutAction; variant: Variant }> = ({
  action,
  variant,
}) => {
  const track = useAnalytics();
  const [showSuccess, setShowSuccess] = useState(false);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    },
    [],
  );

  let resolvedLabelOnSuccess: string | null | undefined;
  let resolvedIconOnSuccess: ActionIconName | null | undefined;
  let resolvedIcon: ActionIconName | null | undefined = action.icon;

  if (isCopyAction(action)) {
    resolvedLabelOnSuccess =
      action.labelOnSuccess === undefined ? 'Copied!' : action.labelOnSuccess;
    resolvedIconOnSuccess =
      action.iconOnSuccess === undefined ? 'check' : action.iconOnSuccess;
    if (resolvedIcon === undefined) {
      resolvedIcon = 'copy';
    }
  }

  const flashSuccess = (): void => {
    if (!resolvedLabelOnSuccess && !resolvedIconOnSuccess) return;
    setShowSuccess(true);
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    successTimeoutRef.current = setTimeout(() => {
      setShowSuccess(false);
    }, SUCCESS_LABEL_DURATION_MS);
  };

  const handleClick = (): void => {
    track(action.event);
    if (isCopyAction(action)) {
      copyToClipboard(action.copy);
    }
    flashSuccess();
  };

  const buttonLabel =
    showSuccess && resolvedLabelOnSuccess
      ? resolvedLabelOnSuccess
      : action.label;
  const buttonIconName =
    showSuccess && resolvedIconOnSuccess ? resolvedIconOnSuccess : resolvedIcon;
  const buttonIcon = buttonIconName ? ACTION_ICONS[buttonIconName] : null;

  const isFeedback = variant === 'feedback';

  if (isLinkAction(action)) {
    return (
      <Button
        variant={isFeedback ? 'ghost' : 'solid'}
        size="md"
        className={
          // A ghost link fits its label, as a copy button does, rather than
          // spanning the callout when it sits below the text
          isFeedback ? cn(FEEDBACK_ACTION_CLASSES, 'ui-w-fit') : undefined
        }
        asChild
      >
        <a
          href={action.href}
          onClick={() => {
            track(action.event);
            flashSuccess();
          }}
        >
          {buttonIcon}
          {buttonLabel}
        </a>
      </Button>
    );
  }

  const button = (
    <Button
      variant="ghost"
      size="md"
      className={cn(
        'ui-col-start-1 ui-row-start-1',
        isFeedback ? FEEDBACK_ACTION_CLASSES : 'dark:ui-text-blue-400',
      )}
      onClick={handleClick}
      type="button"
    >
      {buttonIcon}
      {buttonLabel}
    </Button>
  );

  if (!resolvedLabelOnSuccess) return button;

  // The button shares a grid cell with a hidden copy of itself in its other
  // state, so the cell keeps the width of the wider state and the callout's
  // text does not move when the label changes. The button fits its current
  // label and stays at the start of the cell.
  const otherIconName = showSuccess
    ? resolvedIcon
    : (resolvedIconOnSuccess ?? resolvedIcon);
  return (
    <div className="ui-grid ui-justify-items-start">
      {button}
      <span
        aria-hidden
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'md' }),
          'ui-invisible ui-col-start-1 ui-row-start-1',
        )}
      >
        {otherIconName ? ACTION_ICONS[otherIconName] : null}
        {showSuccess ? action.label : resolvedLabelOnSuccess}
      </span>
    </div>
  );
};

export interface CalloutProps {
  title?: string;
  icon?: string | ReactNode;
  variant?: Variant;
  action?: CalloutAction;
  children: ReactNode;
}

export const Callout: FC<CalloutProps> = ({
  title,
  icon,
  children,
  variant = 'neutral',
  action,
}) => {
  const appliedIcon = icon ?? VARIANT_DEFAULT_ICON[variant];
  const actionKey = action ? (action.copy ?? action.href) : undefined;

  return (
    <div
      className={cn(
        'ui-mb-6 ui-flex ui-flex-col ui-gap-4 ui-rounded ui-p-6 md:ui-flex-row md:ui-items-baseline',
        variant === 'neutral' &&
          'ui-border ui-border-blue-200 ui-bg-blue-100 dark:ui-border-slate-700 dark:ui-bg-slate-900',
        variant === 'positive' &&
          'ui-border ui-border-blue-200 ui-bg-blue-100 dark:ui-border-slate-700 dark:ui-bg-slate-900',
        variant === 'prompt' &&
          'ui-gradient-callout [--callout-bg:theme(colors.blue.100)] dark:[--callout-bg:theme(colors.slate.900)]',
        variant === 'info' &&
          'ui-border ui-border-blue-200 ui-bg-blue-100 dark:ui-border-slate-700 dark:ui-bg-slate-900',
        variant === 'warning' &&
          'ui-border ui-border-orange-200 ui-bg-orange-100 dark:ui-border-orange-800 dark:ui-bg-orange-950',
        variant === 'feedback' &&
          'ui-gradient-callout [--callout-fill:linear-gradient(120deg,theme(colors.lime.100),theme(colors.amber.100))] [--callout-stops:theme(colors.lime.500),theme(colors.amber.500),theme(colors.lime.500)] dark:[--callout-fill:linear-gradient(120deg,rgb(163_230_53/0.1),rgb(251_191_36/0.1)),linear-gradient(theme(colors.slate.900),theme(colors.slate.900))] dark:[--callout-stops:theme(colors.lime.400),theme(colors.amber.400),theme(colors.lime.400)]',
      )}
    >
      <div className="ui-flex ui-min-w-0 ui-flex-1 ui-gap-4 md:ui-items-baseline">
        {appliedIcon ? (
          <span
            aria-hidden
            className="ui-hidden ui-text-xl md:ui-flex ui-flex-none ui-relative ui-top-[3px]"
          >
            {appliedIcon}
          </span>
        ) : null}
        <div className="ui-min-w-0 dark:[&_a]:ui-text-blue-400">
          {title ? (
            <div dangerouslySetInnerHTML={{ __html: snarkdown(title) }} />
          ) : null}
          <div className="ui-mb-0 [&>*:last-child]:ui-mb-0">{children}</div>
        </div>
      </div>
      {action ? (
        <div className="ui-flex-none">
          <ActionButton key={actionKey} action={action} variant={variant} />
        </div>
      ) : null}
    </div>
  );
};
