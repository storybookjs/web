import Link from 'next/link';
import type { ComponentProps } from 'react';
import { mdxComponents } from '@repo/ui';
import { withBasePath } from '../../lib/base-path';
import { resolveHref } from '../../lib/mdx/resolve-href';

type AProps = ComponentProps<typeof mdxComponents.a>;

/**
 * A link in tutorial content. Links to tutorial pages navigate client-side;
 * root-relative links to files are served under the base path; anything else
 * is a plain anchor.
 */
export function A({ href, ...rest }: AProps) {
  if (href === undefined) return <mdxComponents.a {...rest} />;

  const resolved = resolveHref(href);
  if (resolved.internal) {
    return <Link className="ui-text-blue-500" href={resolved.href} {...rest} />;
  }

  return <mdxComponents.a href={withBasePath(href)} {...rest} />;
}
