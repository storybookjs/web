import type { Metadata } from 'next';
import { Community } from '../../components/index/community';
import { Guides } from '../../components/index/guides';
import { Logos } from '../../components/index/logos';
import { Pitch } from '../../components/index/pitch';
import { Testimonials } from '../../components/index/testimonials';
import { absoluteUrl } from '../../lib/base-path';
import { getGuides, loadContent } from '../../lib/content';
import { showDrafts } from '../../lib/content/drafts';

export const metadata: Metadata = {
  alternates: {
    canonical: absoluteUrl('/'),
    types: { 'text/markdown': absoluteUrl('/llms.txt') },
  },
};

function Divider() {
  return <hr className="my-12 border-zinc-200 dark:border-slate-800" />;
}

export default function Page() {
  const index = loadContent();
  const guides = getGuides(index, { includeDrafts: showDrafts() });

  return (
    <>
      <Pitch />
      <Guides guides={guides} index={index} />
      <Logos />
      <Divider />
      <Testimonials />
      <Divider />
      <div className="mb-24">
        <Community />
      </div>
    </>
  );
}
