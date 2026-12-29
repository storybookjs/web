/**
 * The package manager a snippet group shows: the reader's saved choice when
 * the group has a variant for it, otherwise `null`, which shows the group's
 * first variant.
 */
export function pickPackageManager(
  offered: string[],
  preferred: string | null,
): string | null {
  return preferred !== null && offered.includes(preferred) ? preferred : null;
}
