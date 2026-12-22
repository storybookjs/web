import fs from 'node:fs';

/** A content tree on disk, watched for changes */
export interface ContentWatch {
  /** Increases with every change under the root */
  readonly version: number;
  /**
   * Calls `listener` once per burst of changes (an editor's save can touch a
   * file several times). Returns a function that stops the calls.
   */
  subscribe: (listener: () => void) => () => void;
}

/** Changes closer together than this count as one burst */
const burstMs = 50;

/**
 * Watches live on `globalThis`, so that the dev server's module reloads reuse
 * a root's watch instead of opening another one each time.
 */
const registryKey = Symbol.for('tutorials.contentWatches');

function registry(): Map<string, ContentWatch | undefined> {
  const scope = globalThis as typeof globalThis & {
    [registryKey]?: Map<string, ContentWatch | undefined>;
  };
  scope[registryKey] ??= new Map();
  return scope[registryKey];
}

/**
 * Watches a content tree recursively, once per root and process. Returns
 * `undefined` where the platform cannot watch a tree recursively (Node 18 on
 * Linux), after logging once; callers then re-read content on every request.
 */
export function watchContent(root: string): ContentWatch | undefined {
  const watches = registry();
  if (!watches.has(root)) watches.set(root, startWatch(root));
  return watches.get(root);
}

function startWatch(root: string): ContentWatch | undefined {
  let version = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  const notify = () => {
    timer = undefined;
    for (const listener of listeners) listener();
  };

  let watcher: fs.FSWatcher;
  try {
    watcher = fs.watch(root, { recursive: true }, () => {
      version += 1;
      clearTimeout(timer);
      timer = setTimeout(notify, burstMs);
    });
  } catch (error) {
    // eslint-disable-next-line no-console -- a development-only notice
    console.warn(
      `Content in ${root} is not watched (${String(error)}); pages re-read it on every request and do not refresh by themselves.`,
    );
    return undefined;
  }
  watcher.unref();
  watcher.on('error', (error) => {
    // eslint-disable-next-line no-console -- a development-only notice
    console.warn(`Stopped watching content in ${root}: ${String(error)}`);
    watcher.close();
    registry().delete(root);
  });

  return {
    get version() {
      return version;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
