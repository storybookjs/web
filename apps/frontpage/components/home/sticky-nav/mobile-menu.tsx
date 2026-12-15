import type { FC } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronSmallDownIcon } from '@storybook/icons';
import Link from 'next/link';
import { Button } from '@repo/ui';

interface MenuItemProps {
  id: string;
  label: string;
  href: string;
}

interface MenuProps {
  label: string;
  items: MenuItemProps[];
}

export const MobileMenu: FC<MenuProps> = ({ items, label }) => {
  return (
    <DropdownMenu.Root>
      {/* The wrapper hides the trigger on desktop: Button's own display
          class (ui-flex) wins over a md:hidden passed to it */}
      <div className="md:hidden">
        <DropdownMenu.Trigger asChild>
          <Button size="sm" variant="ghostHome">
            {label} <ChevronSmallDownIcon />
          </Button>
        </DropdownMenu.Trigger>
      </div>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          className="min-w-[200px] ml-1 bg-white rounded p-1 shadow-xl will-change-[opacity,transform] data-[side=top]:animate-slideDownAndFade data-[side=right]:animate-slideLeftAndFade data-[side=bottom]:animate-slideUpAndFade data-[side=left]:animate-slideRightAndFade z-50 dark:bg-slate-950"
          sideOffset={4}
        >
          <DropdownMenu.Group>
            {items.map((item) => (
              <DropdownMenu.Item asChild key={item.id}>
                <Link
                  className="flex data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-slate-800 select-none outline-none rounded text-sm px-3 h-8 items-center text-slate-900 dark:text-slate-100"
                  href={item.href}
                >
                  {item.label}
                </Link>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Group>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
