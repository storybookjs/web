import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import { LocalImage } from '@repo/ui/server';

type ImageProps = DetailedHTMLProps<
  HTMLAttributes<HTMLImageElement>,
  HTMLImageElement
>;

interface ImgProps extends ImageProps {
  activeVersion: string;
  src?: string;
  alt?: string;
}

export function Img({ src, alt, activeVersion }: ImgProps) {
  const pathWithoutRoot = src?.replace(/^(?:\.\.\/)+_assets\//, '');
  const path = `/docs-assets/${activeVersion}/${pathWithoutRoot ?? ''}`;
  const localPath = `public${path}`;

  return <LocalImage alt={alt} filePath={localPath} src={path} />;
}
