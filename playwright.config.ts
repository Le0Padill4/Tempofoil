import { defineConfig } from "@playwright/test";
const port = Number(process.env.E2E_PORT || 4174);
const archivePort = Number(process.env.E2E_ARCHIVE_PORT || port + 100);
const baseURL = "http://127.0.0.1:" + port;
const archiveURL = "http://127.0.0.1:" + archivePort;
export default defineConfig({
  testDir: "e2e",
  timeout: 60000,
  workers: Number(process.env.E2E_WORKERS || 1),
  reporter: "list",
  use: { baseURL, locale: "en-US", viewport: { width: 1440, height: 980 }, trace: "retain-on-failure" },
  projects: [
    { name: "personal", testIgnore: /(?:session-change|share)\.spec\.ts$/ },
    // The recovery suite checks both the personal fallback and the historical
    // protection against sharing in a temporary session.
    {
      name: "archive",
      testMatch: /(?:session-change|share|demo-and-trends)\.spec\.ts$/,
      use: { baseURL: archiveURL },
    },
  ],
  webServer: [
    {
      command: "node server/index.mjs",
      env: { PORT: String(port), DATA_DIR: ":memory:" },
      url: baseURL,
      reuseExistingServer: false,
    },
    {
      command: "node scripts/archive-test.mjs",
      env: { PORT: String(archivePort), VITE_ARCHIVE_SERVICES: "1" },
      url: archiveURL,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
      reuseExistingServer: false,
    },
  ],
  expect: { timeout: 8000 },
});
