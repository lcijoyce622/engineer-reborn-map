import type { Page } from "@playwright/test";

/** OpenStreetMap 圖磚網址;e2e 一律攔截,不打外網 */
export const TILE_URL_PATTERN = "https://tile.openstreetmap.org/**";

// 1x1 透明 PNG
const BLANK_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

/** 圖磚請求回透明 PNG;delayMs 給了就先等那麼久再回 */
export async function stubTiles(page: Page, delayMs = 0) {
  await page.route(TILE_URL_PATTERN, async (route) => {
    if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({ status: 200, contentType: "image/png", body: BLANK_PNG });
  });
}

/** 圖磚請求一律失敗(模擬圖磚載不到) */
export async function blockTiles(page: Page) {
  await page.route(TILE_URL_PATTERN, (route) => route.abort());
}
