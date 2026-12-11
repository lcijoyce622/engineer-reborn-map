import { expect, test } from "@playwright/test";
import { stubTiles } from "./tiles";

test("UI-01 首頁打得開,是地圖頁", async ({ page }) => {
  await stubTiles(page);
  await page.goto("/");
  await expect(page).toHaveTitle("軟體工程師失業轉生地圖");
  await expect(page.locator("[data-map-area]")).toBeVisible();
});
