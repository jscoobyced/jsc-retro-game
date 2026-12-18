import { defineConfig } from '@playwright/test';

// The smoke test is manual-only (pnpm test:e2e): it is not part of pnpm check or CI
// until it runs reliably in this environment (intent §9, §12).
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: 'http://localhost:5173',
  },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
});
