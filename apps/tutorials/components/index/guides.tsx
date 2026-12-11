import { withBasePath } from '../../lib/base-path';
import {
  type ContentIndex,
  type Guide,
  getDefaultChapterCount,
} from '../../lib/content';
import { GuideCard } from '../guide/guide-card';

interface GuidesProps {
  index: ContentIndex;
  guides: Guide[];
}

/** A card per guide, in the order given */
export function Guides({ index, guides }: GuidesProps) {
  return (
    <ul className="grid grid-cols-1 gap-10 md:grid-cols-2 xl:grid-cols-4">
      {guides.map(({ slug, href, frontmatter }) => (
        <li key={slug}>
          <GuideCard
            chapterCount={getDefaultChapterCount(index, slug)}
            description={frontmatter.description}
            href={href}
            imageSrc={
              frontmatter.thumbImagePath
                ? withBasePath(frontmatter.thumbImagePath)
                : undefined
            }
            isNew={frontmatter.isNew}
            themeColor={frontmatter.themeColor}
            themeGradientName={frontmatter.themeGradientName}
            title={frontmatter.title}
          />
        </li>
      ))}
    </ul>
  );
}
