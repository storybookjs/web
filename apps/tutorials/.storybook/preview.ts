import { definePreview } from '@storybook/nextjs-vite';
import addonA11y from '@storybook/addon-a11y';
import addonThemes, { withThemeByClassName } from '@storybook/addon-themes';

import '@docsearch/css';
import '../app/globals.css';
import '@repo/ui/styles.css';

export default definePreview({
  decorators: [
    // The app's dark styles follow the `dark` class that next-themes sets
    withThemeByClassName({
      themes: {
        light: '',
        dark: 'dark',
      },
      defaultTheme: 'light',
    }),
  ],

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    nextjs: {
      appDirectory: true,
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },

  addons: [addonA11y(), addonThemes()],
});
