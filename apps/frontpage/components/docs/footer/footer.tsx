'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { cn } from '@repo/utils';
import { Form } from './form';
import type { SendFeedback } from './types';

export type ReactionsProps = null | 'up' | 'down';

/**
 * The look of the feedback `Callout` in `@repo/ui`: a teal outline on the
 * page's own background
 */
const feedbackSurface = 'border border-teal-600 dark:border-teal-500';
const githubDocsBaseUrl = 'https://github.com/storybookjs/storybook/tree/next';

interface FooterProps {
  isIndexPage: boolean;
  sendFeedback: SendFeedback;
}

export function DocsFooter({ isIndexPage, sendFeedback }: FooterProps) {
  const [reaction, setReaction] = useState<ReactionsProps>(null);
  const pathname = usePathname();

  const selectReaction = (r: 'up' | 'down') => {
    if (reaction === null) setReaction(r);
    if (reaction === r) setReaction(null);
    if (reaction && reaction !== r) setReaction(r);
  };

  const duration = 0.2;
  const ease = 'easeInOut';

  useEffect(() => {
    if (reaction) {
      setTimeout(() => {
        document.getElementById('feedback')?.focus();
      }, duration * 1000);
    }
  }, [reaction]);

  return (
    <div className="page-footer flex flex-wrap justify-between gap-4 pb-6 pt-12">
      <motion.div
        initial={{ width: 'auto', height: 48, borderRadius: 24 }}
        animate={{
          width: reaction ? 340 : 'auto',
          height: reaction ? 202 : 48,
          borderRadius: reaction ? 4 : 24,
        }}
        transition={{ duration, ease }}
        className={cn(
          'flex flex-col overflow-hidden rounded-3xl',
          feedbackSurface,
        )}
      >
        <div className="flex h-12 flex-shrink-0 items-center gap-2 pl-5 pr-3 text-sm">
          Was this page useful?
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={cn(
                'h-8 w-8 rounded-full hover:bg-teal-100 dark:hover:bg-teal-400/15',
                reaction === 'up' && 'bg-teal-100 dark:bg-teal-400/15',
              )}
              onClick={() => {
                selectReaction('up');
              }}
            >
              👍
            </button>
            <button
              type="button"
              className={cn(
                'h-8 w-8 rounded-full hover:bg-teal-100 dark:hover:bg-teal-400/15',
                reaction === 'down' && 'bg-teal-100 dark:bg-teal-400/15',
              )}
              onClick={() => {
                selectReaction('down');
              }}
            >
              👎
            </button>
          </div>
        </div>
        <AnimatePresence>
          {reaction ? (
            <Form
              reaction={reaction}
              setReaction={setReaction}
              sendFeedback={sendFeedback}
            />
          ) : null}
        </AnimatePresence>
      </motion.div>
      <a
        href={`${githubDocsBaseUrl}${pathname}${isIndexPage ? '/index' : ''}.mdx`}
        target="_blank"
        className="textsm flex h-12 items-center rounded-full border border-zinc-200 px-5 text-sm transition-all hover:-translate-y-1 hover:border-zinc-400"
        rel="noopener"
      >
        ✍️ Edit on Github
      </a>
    </div>
  );
}
