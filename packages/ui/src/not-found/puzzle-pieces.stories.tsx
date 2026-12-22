import preview from '../../.storybook/preview';
import { PuzzlePieces } from './puzzle-pieces';

const meta = preview.meta({
  title: 'NotFound/PuzzlePieces',
  component: PuzzlePieces,
  globals: { backgrounds: { value: 'dark' } },
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className="ui-relative ui-h-[460px] ui-w-[460px] ui-bg-homeBackground">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({});
