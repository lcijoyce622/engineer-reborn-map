import { defineConfig, devices } from "@playwright/test";
import { E2E_BASE_URL as BASE_URL, E2E_PORT as PORT, INTRO_SEEN_STATE } from "./tests/e2e/introState";

const WEB_SERVER_TIMEOUT_MS = 180_000;

export default defineConfig({
  testDir: "tests/e2e",
  // 預設的 HTML 報告在失敗時會開伺服器、指令不結束
  reporter: process.env.CI ? "github" : "list",
  // 既有測試預設看過開場;開場測試自己清空
  use: {
    baseURL: BASE_URL,
    storageState: INTRO_SEEN_STATE,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && node scripts/serve-static.mjs ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: WEB_SERVER_TIMEOUT_MS,
    env: { BRANDS_FILE: "data/fixtures/brands.sample.json" },
  },
});
