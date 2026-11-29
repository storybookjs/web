/**
 * Returns the text the copy button of a code block copies, given the code as
 * written and the language the block names, if any
 */
export type CopyText = (code: string, language: string | undefined) => string;

/**
 * Copies a `diff` block as the file it results in: removed (`-`) lines are
 * left out and the `+` marker of added lines is dropped. Other code is
 * copied as written. For content whose `diff` blocks are whole files with
 * the changed lines marked.
 */
export const copyDiffAsResult: CopyText = (code, language) => {
  if (language !== 'diff') return code;

  return code
    .split('\n')
    .filter((line) => !line.startsWith('-'))
    .map((line) => (line.startsWith('+') ? line.slice(1) : line))
    .join('\n');
};
