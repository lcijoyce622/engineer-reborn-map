import { INTRO_SEEN_KEY, INTRO_SEEN_VALUE } from "../../app/_components/intro/introSeen";

/** e2e 打包版開在哪(playwright.config.ts 的伺服器和網址都用這個) */
export const E2E_PORT = 3100;
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;

/** 已經看過開場:設定檔預設帶這份,地圖頁不會被開場擋住(docs/pitfalls.md) */
export const INTRO_SEEN_STATE = {
  cookies: [],
  origins: [{ origin: E2E_BASE_URL, localStorage: [{ name: INTRO_SEEN_KEY, value: INTRO_SEEN_VALUE }] }],
};

/** 從沒看過開場:開場測試用 */
export const NO_INTRO_STATE = { cookies: [], origins: [] };
