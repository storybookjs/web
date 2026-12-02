import { renderToStaticMarkup } from 'react-dom/server';
import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { DiffIcon } from '../../code-snippets-wrapper/icons';
import { FigureContext } from './figure-provider';
import { Pre } from './pre';

const sample = `import { fn } from 'storybook/test';

export const Clicked = {
  args: { onClick: fn() },
};`;

const meta = preview.meta({
  title: 'MDX/Pre',
  component: Pre,
  parameters: { layout: 'padded' },
});

export const TypeScript = meta.story({
  args: {
    'data-language': 'ts',
    raw: sample,
    children: <code>{sample}</code>,
  },
});

export const Shell = meta.story({
  args: {
    'data-language': 'sh',
    raw: 'npx storybook init',
    children: <code>npx storybook init</code>,
  },
});

const diff = `     steps:
-      - run: npm test
+      - run: npm run test-storybook`;

export const Diff = meta.story({
  args: {
    'data-language': 'diff',
    raw: diff,
    children: <code>{diff}</code>,
  },
  decorators: [
    (Story) => (
      <FigureContext.Provider value={{ title: 'ci.yml', setTitle: () => {} }}>
        <Story />
      </FigureContext.Provider>
    ),
  ],
  play: async ({ canvas }) => {
    const diffIcon = document.createElement('div');
    diffIcon.innerHTML = renderToStaticMarkup(<DiffIcon />);
    const icon = canvas.getByText('ci.yml').querySelector('svg');
    await expect(icon?.outerHTML).toBe(diffIcon.innerHTML);
  },
});
