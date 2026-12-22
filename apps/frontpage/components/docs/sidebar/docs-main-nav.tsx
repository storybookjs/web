'use client';

import Link from 'next/link';
import type { FC, ReactNode } from 'react';
import { cn, latestVersion } from '@repo/utils';
import { useAnalytics } from '@repo/utils/analytics';
import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import { getVersion } from '../../../lib/get-version';
import {
  APIIcon,
  ChangelogIcon,
  DocsIcon,
  IntegrationsIcon,
  TutorialsIcon,
} from './icons';

export function DocsMainNav() {
  const pathname = usePathname();
  const track = useAnalytics();
  const segment = useSelectedLayoutSegment();
  const slug: string[] = segment ? segment.split('/') : [];
  const activeVersion = getVersion(slug);
  const docsLink =
    activeVersion.id === latestVersion.id
      ? '/docs'
      : `/docs/${activeVersion.inSlug ?? ''}`;

  return (
    <nav className="flex flex-col gap-1.5 text-sm font-medium">
      <Line
        href={docsLink}
        onClick={() => {
          track('GetStartedClick', { location: 'main-nav' });
        }}
        icon={<DocsIcon />}
        isActive={
          pathname.startsWith('/docs') && !pathname.startsWith('/docs/api')
        }
        label="Documentation"
      />
      {Number(activeVersion.id) >= 7 ? (
        <Line
          href="/docs/api"
          icon={<APIIcon />}
          isActive={pathname.startsWith('/docs/api')}
          label="API"
        />
      ) : null}
      <Line
        external
        href="/tutorials"
        icon={<TutorialsIcon />}
        isActive={pathname === '/tutorials'}
        label="Tutorials"
      />
      <Line
        external
        href="/integrations"
        icon={<IntegrationsIcon />}
        isActive={false}
        label="Addons"
      />
      <Line
        href="/releases"
        icon={<ChangelogIcon />}
        isActive={pathname.startsWith('/releases')}
        label="Changelog"
      />
    </nav>
  );
}

const Line: FC<{
  isActive: boolean;
  href: string;
  /**
   * The page belongs to another app, which this site proxies. A plain link
   * loads it in full: `Link` would prefetch it and navigate on the client,
   * and both fail across apps, with requests for the other app's scripts
   * under this site's `/_next/`.
   */
  external?: boolean;
  onClick?: () => void;
  icon: ReactNode;
  label: string;
}> = ({ isActive, href, external = false, label, icon, onClick }) => {
  const Slot = external ? 'a' : Link;
  return (
    <Slot
      className={cn(
        'flex h-8 items-center gap-3 px-2 font-bold transition-colors hover:text-blue-500',
        isActive && 'text-blue-500',
      )}
      href={href}
      onClick={onClick}
    >
      {icon}
      {label}
    </Slot>
  );
};
