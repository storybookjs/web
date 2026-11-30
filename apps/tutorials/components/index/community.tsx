'use client';

/* eslint-disable @next/next/no-img-element -- Avatars are served by GitHub at the requested size */
import { useEffect, useState } from 'react';

interface Contributor {
  id: number;
  login: string;
  avatar_url: string;
}

const contributorsUrl =
  'https://api.github.com/repos/chromaui/learnstorybook.com/contributors';
const storageKey = 'lsbGithubContributors';
const avatarSize = 40;

function isContributorList(value: unknown): value is Contributor[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item: Partial<Contributor> | null) =>
        typeof item?.id === 'number' &&
        typeof item.login === 'string' &&
        typeof item.avatar_url === 'string',
    )
  );
}

/** The contributors cached for this browser session, if any */
function readCached(): Contributor[] | null {
  try {
    const cached = sessionStorage.getItem(storageKey);
    const parsed: unknown = cached ? JSON.parse(cached) : null;
    return isContributorList(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCached(contributors: Contributor[]): void {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(contributors));
  } catch {
    // Storage may be full or disabled; the list is fetched again next time
  }
}

/** The repository's contributors, or null when GitHub can't be reached or refuses */
async function fetchContributors(): Promise<Contributor[] | null> {
  try {
    const response = await fetch(contributorsUrl);
    if (!response.ok) return null;
    const data: unknown = await response.json();
    return isContributorList(data) ? data : null;
  } catch {
    return null;
  }
}

/** A GitHub avatar URL at twice the displayed size, for sharp high-density screens */
function sizedAvatar(url: string): string {
  try {
    const sized = new URL(url);
    sized.searchParams.set('s', String(avatarSize * 2));
    return sized.href;
  } catch {
    return url;
  }
}

/**
 * The community behind the guides: who reviews them, and the avatars of
 * everyone who has contributed to the content repository. Avatars are left
 * out when GitHub's API can't be reached.
 */
export function Community() {
  const [contributors, setContributors] = useState<Contributor[]>([]);

  useEffect(() => {
    const cached = readCached();
    if (cached) {
      setContributors(cached);
      return;
    }

    let active = true;
    void fetchContributors().then((fetched) => {
      if (!fetched) return;
      writeCached(fetched);
      if (active) setContributors(fetched);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <h2 className="mb-3 text-2xl font-bold">
        Peer reviewed and updated all the time
      </h2>
      <p className="mb-8 text-lg leading-8 text-zinc-700 dark:text-slate-300">
        Our guides are peer reviewed by leading folks at Shopify, Auth0, and New
        York Times. Our amazing community of learners keep the guides up to date
        with industry best practices.
      </p>
      {contributors.length > 0 ? (
        <ul className="flex flex-wrap gap-5">
          {contributors.map(({ id, login, avatar_url: avatarUrl }) => (
            <li key={id}>
              <img
                alt={login}
                className="h-10 w-10 rounded-full bg-zinc-100 object-cover dark:bg-slate-800"
                height={avatarSize}
                loading="lazy"
                src={sizedAvatar(avatarUrl)}
                title={login}
                width={avatarSize}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
