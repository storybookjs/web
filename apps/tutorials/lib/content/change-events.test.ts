import { expect, test, vi } from 'vitest';
import { contentChangeEvents } from './change-events';
import type { ContentWatch } from './watch';

function fakeWatch() {
  const listeners = new Set<() => void>();
  const unsubscribed = vi.fn();
  const watch: ContentWatch = {
    version: 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        unsubscribed();
      };
    },
  };
  const change = () => {
    for (const listener of listeners) listener();
  };
  return { watch, change, unsubscribed };
}

const decoder = new TextDecoder();

test('streams one event per change as server-sent events', async () => {
  const { watch, change } = fakeWatch();
  const response = contentChangeEvents(watch, new AbortController().signal);

  expect(response.headers.get('Content-Type')).toBe('text/event-stream');
  expect(response.headers.get('Cache-Control')).toBe('no-cache, no-transform');

  const reader = response.body!.getReader();
  const opening = await reader.read();
  expect(decoder.decode(opening.value)).toBe(': watching content\n\n');

  change();
  const event = await reader.read();
  expect(decoder.decode(event.value)).toBe('data: change\n\n');
  await reader.cancel();
});

test('stops listening when the request is aborted', async () => {
  const { watch, change, unsubscribed } = fakeWatch();
  const controller = new AbortController();
  const reader = contentChangeEvents(
    watch,
    controller.signal,
  ).body!.getReader();
  await reader.read();

  controller.abort();
  expect(unsubscribed).toHaveBeenCalledTimes(1);
  expect(() => {
    change();
  }).not.toThrow();
  expect((await reader.read()).done).toBe(true);
});

test('stops listening when the stream is cancelled', async () => {
  const { watch, unsubscribed } = fakeWatch();
  const reader = contentChangeEvents(
    watch,
    new AbortController().signal,
  ).body!.getReader();
  await reader.read();

  await reader.cancel();
  expect(unsubscribed).toHaveBeenCalledTimes(1);
});
