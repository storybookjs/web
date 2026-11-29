import { SubHeader } from '@repo/ui';
import { Pitch } from '../components/index/pitch';

const tabs = [
  { label: 'Documentation', href: 'https://storybook.js.org/docs' },
  { label: 'Tutorials', href: '/' },
];

export default function Page() {
  return (
    <>
      <SubHeader tabs={tabs} activeHref="/" label="Storybook resources" />
      <Pitch />
    </>
  );
}
