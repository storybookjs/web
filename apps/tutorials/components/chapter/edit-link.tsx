interface EditLinkProps {
  /** The chapter's source file on GitHub */
  href: string;
  label: string;
}

/** Invites readers to improve the chapter on GitHub */
export function EditLink({ href, label }: EditLinkProps) {
  return (
    <p className="mt-12 text-center text-sm font-bold">
      <a
        className="text-zinc-600 transition-colors hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
        href={href}
        rel="noopener"
        target="_blank"
      >
        <span aria-hidden>✍️</span> {label}
      </a>
    </p>
  );
}
