/* eslint-disable no-nested-ternary -- TODO */
import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';
// eslint-disable-next-line import/named -- This should be solved in React 19
import { useFormState, useFormStatus } from 'react-dom';
import { motion } from 'framer-motion';
import { useParams, usePathname } from 'next/navigation';
import { Button } from '@repo/ui';
import { useDocs } from '../../../app/docs/provider';
import { getVersion } from '../../../lib/get-version';
import { type FeedbackState, type SendFeedback } from './types';
import { type ReactionsProps } from './footer';

const initialState: FeedbackState = {};

const inaccessiblyVisuallyHiddenStyles: React.CSSProperties = {
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
};

export function Form({
  reaction,
  setReaction,
  sendFeedback,
}: {
  reaction: string;
  setReaction: Dispatch<SetStateAction<ReactionsProps>>;
  sendFeedback: SendFeedback;
}) {
  const [state, formAction] = useFormState(sendFeedback, initialState);
  const pathname = usePathname();
  const params = useParams<{ slug: string[] }>();
  const { activeRenderer, activeLanguage } = useDocs();
  const activeVersion = getVersion(params.slug);

  useEffect(() => {
    if (state.status === 'ok') {
      setTimeout(() => {
        setReaction(null);
      }, 4000);
    }
  }, [setReaction, state.status]);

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
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration, ease }}
      className="flex flex-1 flex-col gap-3 px-3 pb-3"
      action={formAction}
    >
      {!state.status ? (
        <>
          <input type="hidden" name="reaction" value={reaction} />
          <input type="hidden" name="slug" value={pathname} />
          {activeRenderer ? (
            <input type="hidden" name="renderer" value={activeRenderer} />
          ) : null}
          {activeLanguage ? (
            <input type="hidden" name="language" value={activeLanguage} />
          ) : null}
          {activeVersion ? (
            <input type="hidden" name="version" value={activeVersion.id} />
          ) : null}
          <label htmlFor="feedback" className="sr-only">
            Optional feedback
          </label>
          <textarea
            id="feedback"
            name="feedback"
            className="h-24 w-full rounded-md border border-lime-300 bg-white/70 p-2 text-sm dark:border-lime-300/30 dark:bg-slate-950/60"
            placeholder={`What ${reaction === 'up' ? 'was' : 'wasn’t'} helpful?`}
          />
          <label htmlFor="comment" style={inaccessiblyVisuallyHiddenStyles}>
            Optional comment
          </label>
          <textarea
            id="comment"
            name="comment"
            placeholder="Your feedback..."
            style={inaccessiblyVisuallyHiddenStyles}
            aria-hidden="true"
            tabIndex={-1}
          />
          <SubmitButton />
        </>
      ) : state.status === 'ok' ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-1 flex-col items-center justify-center gap-1 text-sm"
        >
          <div>Your feedback has been received!</div>
          {state.url ? (
            <a
              className="text-lime-800 underline underline-offset-4 dark:text-lime-300"
              target="_blank"
              href={state.url}
              rel="noopener"
            >
              View on Github
            </a>
          ) : (
            <div>Thank you for your help!</div>
          )}
        </motion.div>
      ) : state.status === 'fail' ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-1 flex-col items-center justify-center gap-1 text-sm"
        >
          <div>{state.message}</div>
        </motion.div>
      ) : null}
    </motion.form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  const [text, setText] = useState('Send feedback');

  useEffect(() => {
    if (pending) setText('Sending...');
  }, [pending]);

  return (
    <Button
      variant="ghost"
      size="md"
      type="submit"
      aria-disabled={pending}
      // The light colours replace the button's own blue, which only another
      // `@repo/ui` class can; the dark ones are the site's, so they follow its
      // theme switch
      className="ui-text-lime-800 hover:ui-bg-lime-600/15 dark:text-lime-300 dark:hover:bg-lime-300/10"
    >
      {text}
    </Button>
  );
}
