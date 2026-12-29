'use client';

import type { FC } from 'react';
import { ChevronSmallDownIcon } from '@storybook/icons';
import type { CodeSnippetsFilter } from '@repo/utils';
import { Button } from '../button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../dropdown-menu';

interface DropdownProps {
  list: CodeSnippetsFilter[];
  activeId: string | null;
  action: (id: string) => void;
  type: 'language' | 'packageManager';
}

export const Dropdown: FC<DropdownProps> = ({ list, activeId, action }) => {
  let newActiveId = activeId;
  if (activeId === 'npx') newActiveId = 'npm';

  const activeItem = list.find((item) => item.id === newActiveId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="md"
          className="ui-group !ui-text-zinc-600 hover:!ui-bg-slate-200 hover:!ui-text-zinc-900 dark:!ui-text-slate-400 dark:hover:!ui-bg-slate-800 dark:data-[state=open]:!ui-bg-slate-800 dark:data-[state=open]:!ui-text-slate-400"
        >
          {activeItem?.title}
          <ChevronSmallDownIcon className="ui-transition-transform group-data-[state=open]:ui-rotate-180" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {list.map((item) => {
          return (
            <DropdownMenuItem
              key={item.id}
              onClick={() => {
                item.id && action(item.id);
              }}
            >
              {item.title}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
