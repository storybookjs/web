import type { ReactNode } from 'react';
import { cn } from '../cn';

export interface UserProps {
  src: string;
  name: string;
  detail?: string;
  className?: string;
}

export function User({ src, name, detail, className }: UserProps): ReactNode {
  return (
    <div className={cn('ui-flex ui-items-center ui-gap-3', className)}>
      <img
        src={src}
        alt={name}
        width={40}
        height={40}
        loading="lazy"
        className="ui-h-10 ui-w-10 ui-flex-none ui-rounded-full ui-bg-zinc-100 ui-object-cover dark:ui-bg-slate-800"
      />
      <div className="ui-min-w-0">
        <div className="ui-text-sm ui-font-bold">{name}</div>
        {detail ? (
          <div className="ui-text-sm ui-text-zinc-600 dark:ui-text-slate-400">
            {detail}
          </div>
        ) : null}
      </div>
    </div>
  );
}
