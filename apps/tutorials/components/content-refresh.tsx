'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { withBasePath } from '../lib/base-path';

/**
 * Development only: re-renders the current page whenever a file under
 * `content/` changes, using the events of `app/dev/content-changes`. It also
 * re-renders each time the event stream (re)opens, for changes made while it
 * was not connected: while its route compiled, or while the server restarted.
 */
export function ContentRefresh(): null {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => {
      router.refresh();
    };
    const events = new EventSource(withBasePath('/dev/content-changes/'));
    events.onopen = refresh;
    events.onmessage = refresh;
    return () => {
      events.close();
    };
  }, [router]);

  return null;
}
