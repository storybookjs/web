import { RepoIcon, TwitterIcon } from '@storybook/icons';
import { absoluteUrl } from '../../lib/base-path';
import type { Chapter, Guide } from '../../lib/content';
import type { Dictionary } from '../../lib/i18n/get-dictionary';
import { site } from '../../lib/site';
import { LinkCard } from '../link-card';

interface ChapterLinksProps {
  guide: Guide;
  chapter: Chapter;
  dictionary: Dictionary;
}

function twitterShareUrl(guide: Guide, text: string): string {
  const params = [
    ['original_referer', `${site.origin}/`],
    ['ref_src', 'twsrc^tfw'],
    ['text', text],
    ['tw_p', 'tweetbutton'],
    ['url', absoluteUrl(guide.href)],
    ['via', 'storybookjs'],
  ];
  const query = params
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  return `https://twitter.com/intent/tweet?${query}`;
}

/**
 * The commit of the guide's code that matches the end of the chapter, when
 * both are known, and an invitation to share the guide, when it has share
 * text.
 */
export function ChapterLinks({
  guide,
  chapter,
  dictionary,
}: ChapterLinksProps) {
  const { codeGithubUrl, twitterShareText } = guide.frontmatter;
  const { commit } = chapter.frontmatter;
  const commitUrl =
    codeGithubUrl && commit ? `${codeGithubUrl}/commit/${commit}` : null;

  if (!commitUrl && !twitterShareText) return null;

  return (
    <div className="mt-12 grid gap-5 lg:grid-cols-2">
      {commitUrl && commit ? (
        <LinkCard
          description={dictionary.codeInSync.replace('{commit}', commit)}
          href={commitUrl}
          icon={<RepoIcon size={24} />}
        />
      ) : null}
      {twitterShareText ? (
        <LinkCard
          description={dictionary.shareOnTwitter}
          href={twitterShareUrl(guide, twitterShareText)}
          icon={<TwitterIcon size={24} />}
        />
      ) : null}
    </div>
  );
}
