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

const BLUE_CONTAINER_CLASSES =
  'ui-border ui-border-blue-200 ui-bg-blue-100 dark:ui-border-slate-700 dark:ui-bg-slate-900';

const FEEDBACK_ACTION_CLASSES =
  'ui-text-teal-700 hover:ui-bg-teal-600/10 dark:ui-text-teal-400 dark:hover:ui-bg-teal-400/10';

interface ActionStyle {
  /** The `Button` variant and classes of a link action */
  link: { variant: 'solid' | 'ghost'; className?: string };
  /** The classes of a copy action, which is always a ghost button */
  copy: string;
}

const DEFAULT_ACTION: ActionStyle = {
  link: { variant: 'solid' },
  copy: 'dark:ui-text-blue-400',
};

const FEEDBACK_ACTION: ActionStyle = {
  // A ghost link fits its label, as a copy button does, rather than spanning
  // the callout when it sits below the text
  link: {
    variant: 'ghost',
    className: cn(FEEDBACK_ACTION_CLASSES, 'ui-w-fit'),
  },
  copy: FEEDBACK_ACTION_CLASSES,
};

interface VariantStyle {
  icon?: string | ReactNode;
  container: string;
  action: ActionStyle;
}

const VARIANTS: Record<Variant, VariantStyle> = {
  neutral: { container: BLUE_CONTAINER_CLASSES, action: DEFAULT_ACTION },
  positive: { container: BLUE_CONTAINER_CLASSES, action: DEFAULT_ACTION },
  prompt: {
    icon: <WandIcon size={20} />,
    container:
      'ui-gradient-callout [--callout-bg:theme(colors.blue.100)] dark:[--callout-bg:theme(colors.slate.900)]',
    action: DEFAULT_ACTION,
  },
  info: {
    icon: 'ℹ️',
    container: BLUE_CONTAINER_CLASSES,
    action: DEFAULT_ACTION,
  },
  warning: {
    icon: '⚠️',
    container:
      'ui-border ui-border-orange-200 ui-bg-orange-100 dark:ui-border-orange-800 dark:ui-bg-orange-950',
    action: DEFAULT_ACTION,
  },
  feedback: {
    icon: '💬',
    container: 'ui-border ui-border-teal-600 dark:ui-border-teal-500',
    action: FEEDBACK_ACTION,
  },
};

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

const ActionButton: FC<{ action: CalloutAction; style: ActionStyle }> = ({
  action,
  style,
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

  if (isLinkAction(action)) {
    return (
      <Button
        variant={style.link.variant}
        size="md"
        className={style.link.className}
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
      className={cn('ui-col-start-1 ui-row-start-1', style.copy)}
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
  const style = VARIANTS[variant];
  const appliedIcon = icon ?? style.icon;
  const actionKey = action ? (action.copy ?? action.href) : undefined;

  return (
    <div
      className={cn(
        'ui-mb-6 ui-flex ui-flex-col ui-gap-4 ui-rounded ui-p-6 md:ui-flex-row md:ui-items-baseline',
        style.container,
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
          <ActionButton key={actionKey} action={action} style={style.action} />
        </div>
      ) : null}
    </div>
  );
};
