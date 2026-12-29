'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { withBasePath } from '../lib/base-path';

/**
 * Development only: re-renders the current page whenever a file under
 * `content/` changes, using the events of `app/dev/content-changes`. It also
 * re-renders each time the event stream reopens, for changes made while it
 * was not connected, such as while the server restarted.
 *
 * The first opening does not re-render: the page has only just rendered. On a
 * page that answers 404 a refresh reloads the whole page, so a refresh on
 * every opening would reload it without end.
 */
export function ContentRefresh(): null {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => {
      router.refresh();
    };
    const events = new EventSource(withBasePath('/dev/content-changes/'));
    let hasOpened = false;
    events.onopen = () => {
      if (hasOpened) refresh();
      hasOpened = true;
    };
    events.onmessage = refresh;
    return () => {
      events.close();
    };
  }, [router]);

  return null;
}
