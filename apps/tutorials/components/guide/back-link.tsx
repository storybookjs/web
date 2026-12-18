import Link from 'next/link';
import { ArrowLeftIcon } from '@storybook/icons';

/** Leads from a guide back to the index, in white on the guide's hero band */
export function BackLink() {
  return (
    <div className="flex h-16 items-center">
      <Link
        className="flex items-center gap-3 text-white underline-offset-4 hover:underline"
        href="/"
      >
        <ArrowLeftIcon aria-hidden /> Back to tutorials
      </Link>
    </div>
  );
}
