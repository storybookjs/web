import { RepoIcon, TwitterIcon } from '@storybook/icons';
import { absoluteUrl } from '../../lib/base-path';
import type { Chapter, Guide } from '../../lib/content';
import type { Dictionary } from '../../lib/i18n/get-dictionary';
import { site } from '../../lib/site';
import { LinkCard } from '../link-card';
import { LinkCardGrid } from '../link-card-grid';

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
 * The link to the guide's code at the end of the chapter, to the chapter's
 * commit or branch in the guide's repository, or `null` without both.
 */
function codeLink(
  guide: Guide,
  chapter: Chapter,
  dictionary: Dictionary,
): { href: string; description: string } | null {
  const { codeGithubUrl } = guide.frontmatter;
  const { commit, branch } = chapter.frontmatter;
  if (!codeGithubUrl) return null;
  if (branch) {
    // Branch names may contain slashes, which GitHub reads as part of the name
    const path = branch.split('/').map(encodeURIComponent).join('/');
    return {
      href: `${codeGithubUrl}/tree/${path}`,
      description: dictionary.codeInSyncBranch.replace('{branch}', branch),
    };
  }
  if (commit) {
    return {
      href: `${codeGithubUrl}/commit/${commit}`,
      description: dictionary.codeInSync.replace('{commit}', commit),
    };
  }
  return null;
}

/**
 * The chapter's commit or branch of the guide's code, when the guide has a
 * repository, and an invitation to share the guide, when it has share text.
 * A lone link takes the full width.
 */
export function ChapterLinks({
  guide,
  chapter,
  dictionary,
}: ChapterLinksProps) {
  const { twitterShareText } = guide.frontmatter;
  const code = codeLink(guide, chapter, dictionary);

  if (!code && !twitterShareText) return null;

  return (
    <LinkCardGrid className="mt-12">
      {code ? (
        <LinkCard
          description={code.description}
          href={code.href}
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
    </LinkCardGrid>
  );
}
