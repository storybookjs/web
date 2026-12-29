import Image from 'next/image';
import Link from 'next/link';
import { ChevronSmallDownIcon } from '@storybook/icons';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui';
import { withBasePath } from '../../lib/base-path';
import {
  type Chapter,
  type ContentIndex,
  getCounterpart,
  getFrameworks,
} from '../../lib/content';
import { getFrameworkLogo, getFrameworkName } from '../../lib/frameworks';

interface FrameworkSelectorProps {
  index: ContentIndex;
  chapter: Chapter;
}

function FrameworkLabel({ framework }: { framework: string }) {
  return (
    <>
      <Image
        alt=""
        className="h-4 w-4 flex-none"
        height={16}
        src={withBasePath(getFrameworkLogo(framework))}
        width={16}
      />
      {getFrameworkName(framework)}
    </>
  );
}

/**
 * The chapter's framework, with a menu of the guide's other frameworks when it
 * has any. Each leads to this chapter in that framework, or the nearest page
 * that exists there.
 */
export function FrameworkSelector({ index, chapter }: FrameworkSelectorProps) {
  const frameworks = getFrameworks(index, chapter.guide);

  if (frameworks.length < 2) {
    return (
      <span className="flex items-center gap-2 text-sm font-bold text-zinc-600 dark:text-slate-300">
        <FrameworkLabel framework={chapter.framework} />
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button rounded="full" size="md" variant="outline">
          <span className="sr-only">Framework: </span>
          <FrameworkLabel framework={chapter.framework} />
          <ChevronSmallDownIcon className="transition-transform group-data-[state=open]:rotate-180" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {frameworks.map((framework) => {
          const isCurrent = framework === chapter.framework;
          return (
            <DropdownMenuItem asChild key={framework}>
              <Link
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  isCurrent
                    ? 'cursor-pointer gap-2 font-bold'
                    : 'cursor-pointer gap-2'
                }
                href={getCounterpart(index, chapter, { framework }).href}
              >
                <FrameworkLabel framework={framework} />
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
