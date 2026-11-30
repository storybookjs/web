'use client';

import { useCallback, useState } from 'react';
import { Button } from '@repo/ui';
import { withBasePath } from '../../lib/base-path';
import { markdownHref } from '../../lib/markdown/urls';

interface CopyMarkdownButtonProps {
  /** The chapter's page path, without the base path */
  href: string;
}

/** Copies the chapter's Markdown to the clipboard */
export function CopyMarkdownButton({ href }: CopyMarkdownButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleClick = useCallback(() => {
    void fetch(withBasePath(markdownHref(href)))
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Could not load ${response.url}: ${String(response.status)}`,
          );
        }
        return response.text();
      })
      .then((text) => navigator.clipboard.writeText(text))
      .then(() => {
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
        }, 2000);
      });
  }, [href]);

  return (
    <Button className="gap-1" onClick={handleClick} size="sm" variant="outline">
      {copied ? 'Copied!' : 'Copy markdown'}
    </Button>
  );
}
