import path from 'node:path';
import { LocalImage } from '@repo/ui/server';
import { withBasePath } from '../../lib/base-path';

interface ImgProps {
  src?: string;
  alt?: string;
}

/**
 * A Markdown image. Root-relative sources are files under `public/`, shown at
 * their intrinsic size and served under the base path; a missing file renders
 * nothing. Images hosted elsewhere are shown as they are.
 */
export function Img({ src, alt }: ImgProps) {
  if (!src) return null;

  if (!src.startsWith('/') || src.startsWith('//')) {
    // eslint-disable-next-line @next/next/no-img-element -- The dimensions of a remote image are unknown
    return <img alt={alt ?? ''} src={src} />;
  }

  return (
    <LocalImage
      alt={alt}
      filePath={path.join(process.cwd(), 'public', src)}
      src={withBasePath(src)}
    />
  );
}
