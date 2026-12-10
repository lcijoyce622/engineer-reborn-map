import { expect, test, type Page } from "@playwright/test";

const TILE_URL_PATTERN = "https://tile.openstreetmap.org/**";
// 1x1 透明 PNG
const BLANK_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

async function stubTiles(page: Page) {
  await page.route(TILE_URL_PATTERN, (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: BLANK_PNG }),
  );
}

test("UI-01 首頁打得開", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("軟體工程師失業轉生地圖");
  await expect(page.getByText("轉生準備中")).toBeVisible();
});

test("UI-02 試做地圖顯示 3 個點並合併", async ({ page }) => {
  await stubTiles(page);
  await page.goto("/spike-map/");

  const cluster = page.locator(".marker-cluster");
  const dot = page.locator(".spike-dot");
  await expect(cluster).toHaveText("2");
  await expect(dot).toHaveCount(1);

  await cluster.click();
  await expect(dot).toHaveCount(2);
  await expect(cluster).toHaveCount(0);
});

test("UI-03 試做地圖沒有主控台錯誤、有 OSM 標示", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await stubTiles(page);
  await page.goto("/spike-map/");

  await expect(page.locator(".marker-cluster")).toBeVisible();
  await expect(page.locator(".leaflet-control-attribution")).toContainText("OpenStreetMap");
  expect(errors).toHaveLength(0);
});
