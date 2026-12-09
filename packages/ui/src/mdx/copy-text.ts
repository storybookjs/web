/**
 * Returns the text the copy button of a code block copies, given the code as
 * written and the language the block names, if any
 */
export type CopyText = (code: string, language: string | undefined) => string;

// eslint-disable-next-line prefer-named-capture-group -- The package targets ES6, which has no named groups
const HUNK_HEADER = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/;

/**
 * Whether `lines` are `git diff` or `diff -u` output: a `---` line directly
 * followed by a `+++` line, and a hunk header after them
 */
function isUnifiedDiff(lines: string[]): boolean {
  const header = lines.findIndex(
    (line, i) => line.startsWith('--- ') && lines[i + 1]?.startsWith('+++ '),
  );
  return (
    header !== -1 &&
    lines.slice(header + 2).some((line) => HUNK_HEADER.test(line))
  );
}

/**
 * The lines a unified diff's hunks result in. Each hunk header gives how many
 * lines the hunk has, so a removed line that starts with `--` is not taken
 * for a file header. Headers, and lines outside hunks, are left out.
 */
function resultOfUnifiedDiff(lines: string[]): string[] {
  const result: string[] = [];
  let oldLeft = 0;
  let newLeft = 0;

  for (const line of lines) {
    if (oldLeft > 0 || newLeft > 0) {
      const marker = line[0];
      if (marker === '-') {
        oldLeft--;
      } else if (marker === '+') {
        newLeft--;
        result.push(line.slice(1));
      } else if (marker === '\\') {
        // "\ No newline at end of file"
      } else {
        // A context line. Some editors strip its leading space when it is empty.
        oldLeft--;
        newLeft--;
        result.push(line.slice(1));
      }
      continue;
    }

    const hunk = HUNK_HEADER.exec(line);
    if (hunk) {
      oldLeft = Number(hunk[1] ?? 1);
      newLeft = Number(hunk[2] ?? 1);
    }
  }

  return result;
}

/**
 * Copies a `diff` block as the file it results in. Other code is copied as
 * written.
 *
 * A block is either of these:
 *
 * - A whole file with the changed lines marked. Removed (`-`) lines are left
 *   out and the `+` marker of added lines is dropped. Unchanged lines are
 *   copied as written, so they must not start with `-` or `+`: an unchanged
 *   `- item` or `-- comment` line is taken for a removed line.
 * - `git diff` or `diff -u` output. The headers and removed lines are left out,
 *   and the one-character prefix of the other lines is dropped.
 */
export const copyDiffAsResult: CopyText = (code, language) => {
  if (language !== 'diff') return code;

  const lines = code.split('\n');

  if (isUnifiedDiff(lines)) {
    const result = resultOfUnifiedDiff(lines).join('\n');
    const lineEnding = code.endsWith('\r\n') ? '\r\n' : '\n';
    return code.endsWith('\n') && result ? result + lineEnding : result;
  }

  return lines
    .filter((line) => !line.startsWith('-'))
    .map((line) => (line.startsWith('+') ? line.slice(1) : line))
    .join('\n');
};
