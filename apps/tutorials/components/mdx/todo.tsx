import type { ReactNode } from 'react';
import { mdxComponents } from '@repo/ui';
import { showDrafts } from '../../lib/content/drafts';

const { Callout } = mdxComponents;

/** An author's note, shown only in builds that show drafts */
export function Todo({ children }: { children: ReactNode }) {
  if (!showDrafts()) return null;

  return <Callout variant="warning">{children}</Callout>;
}
