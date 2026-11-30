import { defineConfig } from 'vitest/config';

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
        },
      },
    ],
  },
});
