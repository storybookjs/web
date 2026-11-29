/**
 * Returns the text a reader gets when copying a code block. For a `diff`
 * block that is the resulting file: removed (`-`) lines are left out and the
 * `+` marker of added lines is dropped. Other code is copied as written.
 */
export function getCopyText(raw: string, language?: string | null): string {
  if (language !== 'diff') return raw;

  return raw
    .split('\n')
    .filter((line) => !line.startsWith('-'))
    .map((line) => (line.startsWith('+') ? line.slice(1) : line))
    .join('\n');
}
