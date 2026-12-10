import Image from 'next/image';
import { readImageSize } from './read-image-size';

interface LocalImageProps {
  /** Public URL the image is served from */
  src: string;
  /** Path of the image file on disk, used to read its dimensions */
  filePath: string;
  alt?: string;
  className?: string;
}

/**
 * Renders a local image at its intrinsic dimensions. Renders nothing when the
 * file is missing. Throws when the file is not an image it can read.
 */
export function LocalImage({ src, filePath, alt, className }: LocalImageProps) {
  const dimensions = readImageSize(filePath);
  if (!dimensions) return null;

  return (
    <Image
      alt={alt ?? ''}
      className={className}
      height={dimensions.height}
      src={src}
      width={dimensions.width}
    />
  );
}
