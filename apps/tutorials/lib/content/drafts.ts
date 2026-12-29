/**
 * Whether draft guides and author notes are built: everywhere except the
 * production deploy, which Netlify marks with `CONTEXT=production`.
 */
export function showDrafts(): boolean {
  return process.env.CONTEXT !== 'production';
}
