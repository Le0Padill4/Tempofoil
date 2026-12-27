import { defineConfig } from "@playwright/test";
const port = Number(process.env.E2E_PORT || 4174);
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "e2e",
  timeout: 60000,
  workers: 1,
  reporter: "list",
  use: { baseURL, locale: "en-US", viewport: { width: 1440, height: 980 }, trace: "retain-on-failure" },
  webServer: {
    command: "node server/index.mjs",
    env: { PORT: String(port), DATA_DIR: ":memory:" },
    url: baseURL,
    reuseExistingServer: false,
  },
  expect: { timeout: 8000 },
});
