'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@repo/ui';
import { withBasePath } from '../../lib/base-path';
import { markdownHref } from '../../lib/markdown/urls';

interface CopyMarkdownButtonProps {
  /** The chapter's page path, without the base path */
  href: string;
}

type Status = 'idle' | 'copied' | 'failed';

const labels: Record<Status, string> = {
  idle: 'Copy markdown',
  copied: 'Copied!',
  failed: 'Copy failed',
};

/** The Markdown at a URL. An error response rejects, so it is never copied. */
async function fetchMarkdown(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}: ${String(response.status)}`);
  }
  return response.text();
}

/**
 * Copies the Markdown at a URL. Safari only lets a page write to the
 * clipboard while it handles the click, so where the browser has
 * `ClipboardItem` the write starts at once and receives the text when it has
 * loaded. Elsewhere the text is loaded first and then written.
 */
async function copyMarkdown(url: string): Promise<void> {
  if (typeof ClipboardItem === 'undefined') {
    await navigator.clipboard.writeText(await fetchMarkdown(url));
    return;
  }
  const blob = fetchMarkdown(url).then(
    (text) => new Blob([text], { type: 'text/plain' }),
  );
  await Promise.all([
    navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]),
    blob,
  ]);
}

/**
 * Copies the chapter's Markdown to the clipboard, then says for 2 seconds
 * whether it was copied
 */
export function CopyMarkdownButton({ href }: CopyMarkdownButtonProps) {
  const [status, setStatus] = useState<Status>('idle');
  const reset = useRef<ReturnType<typeof setTimeout>>();

  useEffect(
    () => () => {
      clearTimeout(reset.current);
    },
    [],
  );

  const handleClick = useCallback(() => {
    const show = (result: Status) => {
      setStatus(result);
      clearTimeout(reset.current);
      reset.current = setTimeout(() => {
        setStatus('idle');
      }, 2000);
    };
    copyMarkdown(withBasePath(markdownHref(href))).then(
      () => {
        show('copied');
      },
      () => {
        show('failed');
      },
    );
  }, [href]);

  return (
    <Button className="gap-1" onClick={handleClick} size="sm" variant="outline">
      {labels[status]}
    </Button>
  );
}
