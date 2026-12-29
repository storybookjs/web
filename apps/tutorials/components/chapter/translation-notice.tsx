import { mdxComponents } from '@repo/ui';

interface TranslationNoticeProps {
  /** The notice, in the chapter's language */
  message: string;
  /** Text of the link to the chapter's source file */
  linkLabel: string;
  /** The chapter's source file on GitHub */
  href: string;
}

/** Tells readers that a translation lags behind the English guide, and where to update it */
export function TranslationNotice({
  message,
  linkLabel,
  href,
}: TranslationNoticeProps) {
  return (
    <mdxComponents.Callout variant="warning">
      <p className="leading-7">
        {message}{' '}
        <a
          className="font-bold text-blue-700 hover:underline dark:text-blue-400"
          href={href}
          rel="noopener"
          target="_blank"
        >
          {linkLabel}
        </a>
        .
      </p>
    </mdxComponents.Callout>
  );
}
