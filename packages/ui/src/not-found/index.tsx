import {
  ChevronSmallRightIcon,
  DiscordIcon,
  GithubIcon,
} from '@storybook/icons';
import { Search } from '../search';
import { PuzzlePieces } from './puzzle-pieces';
import { SearchIllustration } from './search-illustration';

interface NotFoundProps {
  algoliaApiKey: string;
}

export function NotFound({ algoliaApiKey }: NotFoundProps) {
  return (
    <div className="ui-m-auto ui-mb-24 ui-flex ui-max-w-[960px] ui-flex-col ui-items-center ui-px-8 ui-pt-24">
      <div className="ui-relative ui-mb-24 ui-flex ui-aspect-square ui-w-full ui-flex-col ui-items-center ui-justify-center ui-gap-4 sm:ui-h-[460px] sm:ui-w-[460px]">
        <h2 className="ui-relative ui-z-10 ui-text-5xl ui-font-bold">404</h2>
        <p className="ui-relative ui-z-10 ui-max-w-80 ui-text-center">
          The page you were looking for couldn&apos;t be found. It may have
          moved. Try double-checking the link or going back.
        </p>
        <PuzzlePieces />
      </div>
      <div className="ui-mb-8 ui-flex ui-w-full ui-gap-4 ui-rounded ui-border ui-border-zinc-300 ui-p-6 md:ui-gap-6 md:ui-p-8 lg:ui-items-center dark:ui-border-slate-800">
        <SearchIllustration />
        <div className="ui-flex ui-flex-1 ui-flex-col lg:ui-flex-row lg:ui-items-center lg:ui-justify-between lg:ui-gap-8">
          <div className="ui-mb-2 lg:ui-mb-0">
            <h2 className="ui-text-lg ui-font-bold">Search the docs</h2>
            <p className="ui-text-zinc-500">
              There&apos;s probably an article for your issue already.
            </p>
          </div>
          <Search algoliaApiKey={algoliaApiKey} />
        </div>
      </div>
      <div className="ui-flex ui-w-full ui-flex-col ui-gap-8 md:ui-flex-row">
        <div className="ui-flex ui-flex-1 ui-gap-4 ui-rounded ui-border ui-border-zinc-300 ui-p-6 md:ui-gap-6 md:ui-p-8 dark:ui-border-slate-800">
          <DiscordIcon className="ui-h-10 ui-w-10 ui-text-[#5B65EA]" />
          <div className="ui-flex-1">
            <h2 className="ui-text-lg ui-font-bold">
              Ask a question in #support chat
            </h2>
            <p className="ui-mb-3 ui-text-zinc-500">
              Resolve issues with community help. A maintainer is usually
              online.
            </p>
            <a
              className="ui-flex ui-items-center ui-gap-2 ui-text-blue-500"
              href="https://discord.gg/storybook"
            >
              Chat now
              <ChevronSmallRightIcon />
            </a>
          </div>
        </div>
        <div className="ui-flex ui-flex-1 ui-gap-4 ui-rounded ui-border ui-border-zinc-300 ui-p-6 md:ui-gap-6 md:ui-p-8 dark:ui-border-slate-800">
          <GithubIcon className="ui-h-10 ui-w-10" />
          <div className="ui-flex-1">
            <h2 className="ui-text-lg ui-font-bold">File an issue on GitHub</h2>
            <p className="ui-mb-3 ui-text-zinc-500">
              Please report issues, someone else may have the same issue.
            </p>
            <a
              className="ui-flex ui-items-center ui-gap-2 ui-text-blue-500"
              href="https://github.com/storybookjs/storybook"
            >
              View GitHub Issues
              <ChevronSmallRightIcon />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
