import { defineConfig, devices } from '@playwright/test';
export default defineConfig({ testDir: './tests/e2e', fullyParallel: false, workers: 2, forbidOnly: !!process.env.CI, retries: process.env.CI ? 1 : 0, reporter: 'list', use: { ...devices['Desktop Chrome'], headless: true, trace: 'retain-on-failure' }, projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }], webServer: [
  { command: 'pnpm --filter @lab/web start', url: 'http://127.0.0.1:3000', reuseExistingServer: !process.env.CI, timeout: 120_000 },
  { command: 'pnpm --filter @lab/creator-studio start', url: 'http://127.0.0.1:3001', reuseExistingServer: !process.env.CI, timeout: 120_000 },
  { command: 'pnpm --filter @lab/strange-tools start', url: 'http://127.0.0.1:3002', reuseExistingServer: !process.env.CI, timeout: 120_000 }
] });
