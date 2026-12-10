import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const WEB_SERVER_TIMEOUT_MS = 180_000;

export default defineConfig({
  testDir: "tests/e2e",
  // 預設的 HTML 報告在失敗時會開伺服器、指令不結束
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: BASE_URL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && node scripts/serve-static.mjs ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: WEB_SERVER_TIMEOUT_MS,
    env: { BRANDS_FILE: "data/fixtures/brands.sample.json" },
  },
});
