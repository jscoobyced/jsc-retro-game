import { defineConfig } from '@playwright/test';

// The e2e tests are manual-only (pnpm test:e2e): not part of pnpm check or CI;
// the browser is bridged per the Harness note in docs/STATUS.md.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: 'http://localhost:5173',
    // Q1: the context supports touch, so the smoke test exercises the touch path.
    hasTouch: true,
  },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
});
