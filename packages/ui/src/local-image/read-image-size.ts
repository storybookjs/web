import sizeOf from 'image-size';

const isMissingFile = (error: unknown): boolean =>
  error instanceof Error && 'code' in error && error.code === 'ENOENT';

/**
 * Reads the pixel dimensions of an image file. Returns `null` when the file
 * is missing or has no dimensions. Throws when the file exists but is not an
 * image it can read, so a broken image fails the build instead of
 * disappearing from the page.
 */
export function readImageSize(
  filePath: string,
): { width: number; height: number } | null {
  try {
    const { width, height } = sizeOf(filePath);
    if (!width || !height) return null;
    return { width, height };
  } catch (error) {
    if (isMissingFile(error)) return null;
    throw error;
  }
}
