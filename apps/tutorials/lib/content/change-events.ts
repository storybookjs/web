import type { ContentWatch } from './watch';

const encoder = new TextEncoder();

/**
 * A server-sent event stream with one `change` event per burst of content
 * changes. It ends when the request is aborted or the reader cancels it.
 */
export function contentChangeEvents(
  watch: ContentWatch,
  signal: AbortSignal,
): Response {
  let stop = () => {};

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const unsubscribe = watch.subscribe(() => {
        if (open) controller.enqueue(encoder.encode('data: change\n\n'));
      });
      stop = () => {
        if (!open) return;
        open = false;
        unsubscribe();
        signal.removeEventListener('abort', closeStream);
      };
      const closeStream = () => {
        stop();
        controller.close();
      };

      controller.enqueue(encoder.encode(': watching content\n\n'));
      if (signal.aborted) closeStream();
      else signal.addEventListener('abort', closeStream);
    },
    cancel() {
      stop();
    },
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
    },
  });
}
