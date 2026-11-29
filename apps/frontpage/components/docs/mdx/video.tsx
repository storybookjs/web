import fs from 'node:fs';
import type { DetailedHTMLProps, FC, HTMLAttributes } from 'react';
import { Video as VideoElement } from '@repo/ui';

type ImageProps = DetailedHTMLProps<
  HTMLAttributes<HTMLVideoElement>,
  HTMLVideoElement
>;

type VideoProps = ImageProps & {
  activeVersion: string;
  src?: string;
};

export const Video: FC<VideoProps> = ({ src, activeVersion }) => {
  const pathWithoutRoot = src?.replace('../_assets/', '');
  const path = `/docs-assets/${activeVersion}/${pathWithoutRoot ?? ''}`;
  const localPath = `public${path}`;

  // Check if the file exists
  const fileExists = fs.existsSync(localPath);
  if (!fileExists) return null;

  return <VideoElement className="mb-6" src={path} />;
};
