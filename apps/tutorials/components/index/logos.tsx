/* eslint-disable @next/next/no-img-element -- Logos are SVGs, shown at their own aspect ratio */
import { withBasePath } from '../../lib/base-path';

const logos = [
  { src: '/brands/logo-nike.svg', alt: 'Nike' },
  { src: '/brands/logo-shopify.svg', alt: 'Shopify' },
  { src: '/brands/logo-dazn.svg', alt: 'DAZN' },
  { src: '/brands/logo-invision.svg', alt: 'InVision' },
  { src: '/brands/logo-oreilly.svg', alt: `O'Reilly` },
  { src: '/brands/logo-betterment.svg', alt: 'Betterment' },
  { src: '/brands/logo-hashicorp.svg', alt: 'Hashicorp' },
];

/** Companies whose developers read the guides */
export function Logos() {
  return (
    <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-10 opacity-50 grayscale dark:opacity-60 dark:invert">
      {logos.map(({ src, alt }) => (
        <li className="flex w-1/4 justify-center lg:w-auto lg:flex-1" key={src}>
          <img
            alt={alt}
            className="block h-auto max-h-[50px] w-full max-w-[100px]"
            src={withBasePath(src)}
          />
        </li>
      ))}
    </ul>
  );
}
