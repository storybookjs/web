import sizeOf from 'image-size';

/**
 * Reads the pixel dimensions of an image file. Returns `null` when the file
 * is missing, unreadable, or its dimensions cannot be determined.
 */
export function readImageSize(
  filePath: string,
): { width: number; height: number } | null {
  try {
    const { width, height } = sizeOf(filePath);
    if (!width || !height) return null;
    return { width, height };
  } catch {
    return null;
  }
}
