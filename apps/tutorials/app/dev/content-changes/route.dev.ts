import { contentRoot } from '../../../lib/content';
import { contentChangeEvents } from '../../../lib/content/change-events';
import { watchContent } from '../../../lib/content/watch';

export const dynamic = 'force-dynamic';

/**
 * Development server only (see `pageExtensions` in `next.config.mjs`): a
 * server-sent event per change under `content/`, which `ContentRefresh` turns
 * into a page refresh.
 */
export function GET(request: Request): Response {
  const watch = watchContent(contentRoot());
  // 204 tells EventSource not to reconnect
  if (!watch) return new Response(null, { status: 204 });
  return contentChangeEvents(watch, request.signal);
}
