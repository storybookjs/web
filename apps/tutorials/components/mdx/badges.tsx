import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import { Pill } from '@repo/ui';
import { withBasePath } from '../../lib/base-path';

/** The technologies a guide uses, shown as a row of badges */
export function Badges({ children }: { children: ReactNode }) {
  return <div className="mb-6 flex flex-wrap gap-2">{children}</div>;
}

/** Serves the `img` elements in `node` under the base path */
function withBasePathOnImages(node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<{ src?: unknown; children?: ReactNode }>(child)) {
      return child;
    }
    if (child.type === 'img' && typeof child.props.src === 'string') {
      return cloneElement(child, { src: withBasePath(child.props.src) });
    }
    if (child.props.children === undefined) return child;
    return cloneElement(
      child,
      undefined,
      withBasePathOnImages(child.props.children),
    );
  });
}

/** One technology: an icon `img` and its name */
export function Badge({ children }: { children: ReactNode }) {
  return (
    <Pill noHover>
      <div className="flex items-center gap-1.5 [&>p]:contents [&_img]:w-4">
        {withBasePathOnImages(children)}
      </div>
    </Pill>
  );
}
