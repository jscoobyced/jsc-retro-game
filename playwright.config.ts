import { defineConfig } from '@playwright/test';

// The e2e tests run in pnpm check (full mode only — check:fast and CI skip
// them) and as pnpm test:e2e; the browser is bridged per the Harness note in
// docs/STATUS.md (scripts/check.sh sets the default here).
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
