/* eslint-disable @next/next/no-img-element -- The avatar's URL is used as given, at a fixed size */
import type { ReactNode } from 'react';
import { cn } from '@repo/utils';

export interface UserProps {
  src: string;
  name: string;
  detail?: string;
  className?: string;
}

export function User({ src, name, detail, className }: UserProps): ReactNode {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img
        src={src}
        alt={name}
        width={40}
        height={40}
        loading="lazy"
        className="h-10 w-10 flex-none rounded-full bg-zinc-100 object-cover dark:bg-slate-800"
      />
      <div className="min-w-0">
        <div className="font-bold leading-5">{name}</div>
        {detail ? (
          <div className="text-sm text-zinc-600 dark:text-slate-400">
            {detail}
          </div>
        ) : null}
      </div>
    </div>
  );
}
