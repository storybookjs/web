import { existsSync } from 'node:fs';
import path from 'node:path';
import { LocalImage } from '@repo/ui/server';
import { withBasePath } from '../../lib/base-path';

interface ImgProps {
  src?: string;
  alt?: string;
}

/**
 * A Markdown image. Root-relative sources are files under `public/`, shown at
 * their intrinsic size and served under the base path. A file that is not in
 * `public/` yet renders as a plain `<img>`, so the page shows a broken image
 * where it belongs until the file is added; the content tests keep published
 * guides from referencing one. Images hosted elsewhere are shown as they are.
 */
export function Img({ src, alt }: ImgProps) {
  if (!src) return null;

  if (!src.startsWith('/') || src.startsWith('//')) {
    // eslint-disable-next-line @next/next/no-img-element -- The dimensions of a remote image are unknown
    return <img alt={alt ?? ''} src={src} />;
  }

  const filePath = path.join(process.cwd(), 'public', src);
  if (!existsSync(filePath)) {
    // eslint-disable-next-line @next/next/no-img-element -- A missing file has no dimensions
    return <img alt={alt ?? ''} src={withBasePath(src)} />;
  }

  return <LocalImage alt={alt} filePath={filePath} src={withBasePath(src)} />;
}
