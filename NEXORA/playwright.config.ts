import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end test configuration.
 *
 * Requires a running PostgreSQL instance and a seeded database:
 *   1. cp .env.example .env  (fill DATABASE_URL)
 *   2. npm run db:migrate && npm run db:seed
 *   3. npx playwright install chromium
 *   4. npm run test:e2e
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npm run build && npm run start',
        url: 'http://localhost:3000',
        timeout: 240_000,
        reuseExistingServer: true,
      },
});
