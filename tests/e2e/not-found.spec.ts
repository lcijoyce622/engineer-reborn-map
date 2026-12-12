import { expect, test } from "@playwright/test";
import { theme } from "../../theme";
import { MOBILE } from "./a11y";
import { stubTiles } from "./tiles";

const DESKTOP = { width: 1280, height: 800 };
const TABLET = { width: 768, height: 1024 };
const EGG = '[data-shell="easter-egg"]';

const { notFound, easterEggs, shell } = theme.copy;

// 首頁是地圖頁:圖磚一律攔截,不打外網
test.beforeEach(async ({ page }) => {
  await stubTiles(page);
});

test.describe("404 頁", () => {
  test("UI-04 打開不存在的網址顯示 404 頁", async ({ page }) => {
    const response = await page.goto("/abc");
    expect(response?.status()).toBe(404);
    await expect(page.getByText(notFound.title, { exact: true })).toBeVisible();
    await expect(page.getByText(notFound.body, { exact: true })).toBeVisible();
    const back = page.getByRole("link", { name: notFound.action, exact: true });
    await expect(back).toBeVisible();
    await back.click();
    await expect(page).toHaveURL((url) => url.pathname === "/");
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("UI-05 404 頁的分頁標題", async ({ page }) => {
    await page.goto("/abc");
    await expect(page).toHaveTitle(notFound.pageTitle);
    await expect(page).toHaveTitle("找不到頁面｜軟體工程師失業轉生地圖");
  });

  test("ERR-04 兩層的不存在網址也是 404", async ({ page }) => {
    const response = await page.goto("/brands/not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByText(notFound.body, { exact: true })).toBeVisible();
  });
});

test.describe("頁尾彩蛋", () => {
  test("UI-06 每頁頁尾有一句彩蛋", async ({ page }) => {
    for (const path of ["/", "/list/", "/about/"]) {
      await page.goto(path);
      const egg = page.locator(EGG);
      await expect(egg, path).toBeVisible();
      expect(easterEggs, path).toContain((await egg.innerText()).trim());
    }
  });

  test("REG-02 手機頁尾的彩蛋不被分頁擋住", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    for (const path of ["/", "/list/", "/about/"]) {
      await page.goto(path);
      await expect(page.locator(EGG), path).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const egg = await page.locator(EGG).boundingBox();
      const tabs = await page.getByRole("navigation", { name: shell.tabsLabel }).boundingBox();
      expect((egg?.y ?? 0) + (egg?.height ?? 0), path).toBeLessThanOrEqual(tabs?.y ?? 0);
    }
  });

  test("REG-03 電腦版地圖頁、清單頁沒有多出整頁捲軸", async ({ page }) => {
    for (const size of [DESKTOP, TABLET]) {
      await page.setViewportSize(size);
      for (const path of ["/", "/list/"]) {
        await page.goto(path);
        await expect(page.locator(EGG), `${path} ${size.width}`).toBeVisible();
        const { scrollHeight, innerHeight } = await page.evaluate(() => ({
          scrollHeight: document.documentElement.scrollHeight,
          innerHeight: window.innerHeight,
        }));
        expect(scrollHeight, `${path} ${size.width}`).toBeLessThanOrEqual(innerHeight);
      }
    }
  });
});
