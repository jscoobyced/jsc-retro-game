import { defineConfig } from 'vitest/config';

export default defineConfig({
  server: { port: 5173 },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // shortcut: the DOM entry and the Phaser scene/UI layer are outside unit coverage;
      // they are proven by the e2e smoke test and the manual UI check, not by Node unit tests
      exclude: ['src/main.ts', 'src/game/scenes/**', 'src/game/ui/**'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
