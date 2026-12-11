/** 清單頁電腦版:表格自己捲動,左邊篩選一直看得到(使用者 2026-12-11 要求)。用範例資料。 */
import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1280, height: 720 };

test("表格捲到最底,篩選和表格標題列仍在畫面上,整頁沒有跟著捲", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/list/");
  const tableBox = page.locator("table").locator("xpath=..");
  const scroll = await tableBox.evaluate((el) => ({ client: el.clientHeight, scroll: el.scrollHeight }));
  expect(scroll.scroll).toBeGreaterThan(scroll.client);

  await tableBox.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(page.locator('tr[data-brand-id]').last()).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const filter = page.getByRole("complementary").getByRole("button").first();
  await expect(filter).toBeInViewport();
  await expect(page.locator("thead th").first()).toBeInViewport();
  // 頂欄和頁尾也在同一個畫面裡,整頁不用捲
  await expect(page.locator("header").first()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
  await filter.click();
  await expect(page).toHaveURL(/industry=/);
});

test("讀到網址後只套用篩選,表格不會被拆掉重建", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  // 頁面一開始就記下被拿掉的表格數
  await page.addInitScript(() => {
    const w = window as unknown as { removedTables: number };
    w.removedTables = 0;
    new MutationObserver((records) => {
      for (const r of records)
        for (const node of Array.from(r.removedNodes))
          if (node instanceof Element && (node.matches("table") || node.querySelector("table"))) w.removedTables += 1;
    }).observe(document, { childList: true, subtree: true });
  });
  for (const path of ["/list/", "/list/?industry=drink"]) {
    await page.goto(path);
    await page.locator("main[data-url-ready]").waitFor({ state: "attached" });
    expect(await page.evaluate(() => (window as unknown as { removedTables: number }).removedTables)).toBe(0);
  }
  await expect(page.locator("tbody tr[data-brand-id]")).toHaveCount(2);
});
