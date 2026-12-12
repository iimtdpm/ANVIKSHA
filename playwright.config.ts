import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// Set PLAYWRIGHT_BASE_URL to run the same suite against a deployed site (production smoke test).
const REMOTE = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: REMOTE ?? `http://localhost:${PORT}`,
    trace: 'off',
  },
  projects: [
    { name: 'e2e', testMatch: /.*\.e2e\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'a11y', testMatch: /.*\.a11y\.ts/, use: { ...devices['Desktop Chrome'] } },
    // The single-file build opened from disk with the network blocked (brief §11: works offline in Demo Mode).
    ...(REMOTE
      ? []
      : [{ name: 'offline', testMatch: /.*\.offline\.ts/, use: { ...devices['Desktop Chrome'] } }]),
    // Visual QA screenshots of every route at three widths (npm run qa:screenshots); not part of check.
    { name: 'visual', testMatch: /.*\.visual\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: REMOTE
    ? undefined
    : {
        command: `npx vite preview --port ${PORT} --strictPort`,
        port: PORT,
        reuseExistingServer: !process.env.CI,
      },
});
