import type { ReactNode } from 'react';
import { cn } from '@repo/utils';

export interface LinkCardGridProps {
  /** `LinkCard`s. `null` children take no space. */
  children: ReactNode;
  className?: string;
}

/**
 * Link cards, stacked on small screens and from the `lg` breakpoint side by
 * side in equal columns that fill the row, so a lone card takes the full
 * width.
 */
export function LinkCardGrid({
  children,
  className,
}: LinkCardGridProps): ReactNode {
  return (
    <div
      className={cn('grid gap-5 lg:auto-cols-fr lg:grid-flow-col', className)}
    >
      {children}
    </div>
  );
}
