import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// Unfinished features (the Inquiry Loop on the draft case) are tested against a separate `features` build.
const FEATURES_PORT = 4174;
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
    // Not run against a deployed site: production deliberately does not contain these features.
    ...(REMOTE
      ? []
      : [
          {
            name: 'features',
            testMatch: /.*\.features\.ts/,
            use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${FEATURES_PORT}` },
          },
        ]),
  ],
  webServer: REMOTE
    ? undefined
    : [
        {
          command: `npx vite preview --port ${PORT} --strictPort`,
          port: PORT,
          reuseExistingServer: !process.env.CI,
        },
        {
          // Vite allows one preview per project unless told otherwise; the two serve different folders on different ports.
          command: `npx vite preview --outDir dist-features --port ${FEATURES_PORT} --strictPort --bypass-lock`,
          port: FEATURES_PORT,
          reuseExistingServer: !process.env.CI,
        },
      ],
});
