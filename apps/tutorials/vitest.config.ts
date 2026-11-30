import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        // The tsconfig leaves JSX for Next to compile; tests compile it here
        oxc: { jsx: { runtime: 'automatic' } },
        test: {
          name: 'node',
          environment: 'node',
          include: ['**/*.test.{ts,tsx}'],
          // Storybook's Next plugin sets NODE_ENV to development for the
          // whole run; these tests expect what Vitest sets on its own
          env: { NODE_ENV: 'test' },
        },
      },
      {
        plugins: [
          // Runs the stories of the Storybook in .storybook as tests
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
