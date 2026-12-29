import type { ReactNode } from 'react';
import type { GuideFrontmatter } from '../../lib/content';
import { User } from '../user';

type Person = NonNullable<GuideFrontmatter['authors']>[number];

interface ContributorsProps {
  authors?: Person[];
  contributors?: Person[];
}

function Group({ title, people }: { title: string; people: Person[] }) {
  return (
    <div className="flex-1">
      <h3 className="mb-5 text-[13px]/5 font-bold uppercase tracking-widest text-zinc-500 dark:text-slate-400">
        {title}
      </h3>
      <ul className="flex flex-col gap-5">
        {people.map((person) => (
          <li key={person.name}>
            <User {...person} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The guide's authors and, when it has any, its reviewers */
export function Contributors({
  authors,
  contributors,
}: ContributorsProps): ReactNode {
  const hasAuthors = authors !== undefined && authors.length > 0;
  const hasReviewers = contributors !== undefined && contributors.length > 0;
  if (!hasAuthors && !hasReviewers) return null;

  return (
    <div className="mt-12 flex flex-col gap-10 sm:flex-row">
      {hasAuthors ? (
        <Group
          people={authors}
          title={authors.length === 1 ? 'Author' : 'Authors'}
        />
      ) : null}
      {hasReviewers ? (
        <Group people={contributors} title="Reviewed by" />
      ) : null}
    </div>
  );
}
