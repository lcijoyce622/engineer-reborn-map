import { expect, test, type Page } from "@playwright/test";
import { theme } from "../../theme";
import { MIN_TOUCH_PX, MOBILE } from "./a11y";
import { INTRO_SEEN_KEY } from "../../app/_components/intro/introSeen";
import { INTRO_SEEN_STATE, NO_INTRO_STATE } from "./introState";
import { stubTiles } from "./tiles";

const DESKTOP = { width: 1280, height: 800 };
const SETTLE_MS = 1000;
const JOB_COUNT = 18;
const PEARL_LAB = "珍奶實驗室";
const REDUCED_MOTION_MAX_SECONDS = 0.00001;

const { intro, shell } = theme.copy;
const BODY = `偵測到可轉生的職業 ${JOB_COUNT} 種。是否接受轉生?`;

// 從沒看過開場開始
test.use({ storageState: NO_INTRO_STATE });

// 首頁是地圖頁:圖磚一律攔截,不打外網
test.beforeEach(async ({ page }) => {
  await stubTiles(page);
});

const introDialog = (page: Page) => page.getByRole("dialog", { name: intro.title });
const brandDialog = (page: Page) => page.getByRole("dialog", { name: PEARL_LAB });
const mapArea = (page: Page) => page.locator("[data-map-area]");
const seenValue = (page: Page) => page.evaluate((key) => localStorage.getItem(key), INTRO_SEEN_KEY);

async function boxOf(locator: ReturnType<Page["locator"]>) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("元素不在畫面上");
  return box;
}

async function activeIsFirstAccept(page: Page): Promise<boolean> {
  return introDialog(page)
    .getByRole("button", { name: intro.accept, exact: true })
    .first()
    .evaluate((el) => el === document.activeElement);
}

test.describe("開場:介面", () => {
  test("UI-01 第一次進站先看到地圖再跳出提示", async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("data-map-area");
    expect(html).not.toContain('role="dialog"');

    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await expect(mapArea(page)).toBeVisible();
    const dialog = introDialog(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(BODY, { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: intro.accept, exact: true })).toHaveCount(2);
    await expect(dialog.getByRole("button", { name: intro.skip, exact: true })).toHaveCount(1);
    await expect(dialog.locator("[data-dialog-hero] img")).toHaveCount(1);
  });

  test("UI-02 手機尺寸提示框不超出畫面、按鈕好按", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/");
    const dialog = introDialog(page);
    await expect(dialog).toBeVisible();
    const box = await boxOf(dialog);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(MOBILE.width);
    expect(box.y + box.height).toBeLessThanOrEqual(MOBILE.height);
    const buttons = await dialog.getByRole("button").all();
    expect(buttons).toHaveLength(3);
    // Linux 字型算出的高度會有小數誤差(例:43.99997),先取整數像素再比
    for (const button of buttons) expect(Math.round((await boxOf(button)).height)).toBeGreaterThanOrEqual(MIN_TOUCH_PX);
  });

  test("UI-03 角色圖位置:電腦版在框左邊、手機版在標題上面", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const dialog = introDialog(page);
    await expect(dialog).toBeVisible();
    const hero = dialog.locator("[data-dialog-hero]");
    const heroBox = await boxOf(hero);
    const dialogBox = await boxOf(dialog);
    expect(heroBox.x + heroBox.width).toBeLessThanOrEqual(dialogBox.x);

    await page.setViewportSize(MOBILE);
    await page.reload();
    await expect(dialog).toBeVisible();
    const mobileHero = await boxOf(dialog.locator("[data-dialog-hero]"));
    const heading = await boxOf(dialog.getByRole("heading"));
    expect(mobileHero.y + mobileHero.height).toBeLessThanOrEqual(heading.y);
    expect(mobileHero.x).toBeGreaterThanOrEqual(0);
  });
});

test.describe("開場:行為", () => {
  for (const [id, label, pick] of [
    ["ACT-01", "按第一顆「是」", (page: Page) => introDialog(page).getByRole("button", { name: intro.accept, exact: true }).first()],
    ["ACT-02", "按第二顆「是」", (page: Page) => introDialog(page).getByRole("button", { name: intro.accept, exact: true }).nth(1)],
    ["ACT-03", "按「略過」", (page: Page) => introDialog(page).getByRole("button", { name: intro.skip, exact: true })],
  ] as const) {
    test(`${id} ${label}關閉、重新整理不再出現`, async ({ page }) => {
      await page.setViewportSize(DESKTOP);
      await page.goto("/");
      await expect(introDialog(page)).toBeVisible();
      await pick(page).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(await seenValue(page)).toBe("1");

      await page.reload();
      await expect(mapArea(page)).toBeVisible();
      await page.waitForTimeout(SETTLE_MS);
      await expect(page.getByRole("dialog")).toHaveCount(0);
    });
  }

  test("ACT-04 重看開場", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await introDialog(page).getByRole("button", { name: intro.accept, exact: true }).first().click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.getByRole("contentinfo").getByRole("button", { name: shell.replayIntro, exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === "/");
    expect(new URL(page.url()).pathname).toBe("/");
    await expect(introDialog(page)).toBeVisible();
  });

  test("ACT-05 只用鍵盤:Enter 和 Esc 都能關閉", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await expect(introDialog(page)).toBeVisible();
    expect(await activeIsFirstAccept(page)).toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await seenValue(page)).toBe("1");

    await page.evaluate((key) => localStorage.removeItem(key), INTRO_SEEN_KEY);
    await page.reload();
    await expect(introDialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await seenValue(page)).toBe("1");
  });

  test("ACT-07 清單頁、關於頁不出現開場", async ({ page }) => {
    await page.goto("/list/");
    await page.waitForTimeout(SETTLE_MS);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.goto("/about/");
    await page.waitForTimeout(SETTLE_MS);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("ACT-08 第一次來的人從品牌連結進站:先開場、關掉後才開面板", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/?brand=pearl-lab");
    await expect(introDialog(page)).toBeVisible();
    await expect(brandDialog(page)).toHaveCount(0);
    expect(await activeIsFirstAccept(page)).toBe(true);

    await page.keyboard.press("Escape");
    await expect(introDialog(page)).toHaveCount(0);
    await expect(brandDialog(page)).toBeVisible();
  });
});

test.describe("開場:回訪者", () => {
  // 預設帶看過開場(跟 playwright.config.ts 一致)
  test.use({ storageState: INTRO_SEEN_STATE });

  test("ACT-06 回訪者不會閃一下提示", async ({ page }) => {
    await page.addInitScript(() => {
      const win = window as unknown as { __dialogSeen: boolean };
      win.__dialogSeen = false;
      new MutationObserver(() => {
        if (document.querySelector('[role="dialog"]')) win.__dialogSeen = true;
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/");
    await expect(mapArea(page)).toBeVisible();
    await page.waitForTimeout(SETTLE_MS);
    expect(await page.evaluate(() => (window as unknown as { __dialogSeen: boolean }).__dialogSeen)).toBe(false);
  });

  test("ACT-09 回訪者從品牌連結進站:直接開面板", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/?brand=pearl-lab");
    await expect(brandDialog(page)).toBeVisible();
    await expect(introDialog(page)).toHaveCount(0);
  });
});

test.describe("開場:異常與邊界", () => {
  test("ERR-01 瀏覽器擋儲存:每次都出現、不報錯、不卡住", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.addInitScript(() => {
      for (const method of ["getItem", "setItem", "removeItem"] as const) {
        Storage.prototype[method] = () => {
          throw new DOMException("blocked", "SecurityError");
        };
      }
    });
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await expect(introDialog(page)).toBeVisible();
    await introDialog(page).getByRole("button", { name: intro.accept, exact: true }).first().click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.reload();
    await expect(introDialog(page)).toBeVisible();
    expect(errors).toHaveLength(0);
  });

  test("ERR-02 減少動態:開場沒有動畫", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const dialog = introDialog(page);
    await expect(dialog).toBeVisible();
    const durations = await dialog.evaluate((el) => [
      getComputedStyle(el).animationDuration,
      getComputedStyle(el.parentElement!).animationDuration,
    ]);
    for (const duration of durations) expect(parseFloat(duration)).toBeLessThanOrEqual(REDUCED_MOTION_MAX_SECONDS);
    expect(await dialog.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await expect(dialog).toHaveCSS("opacity", "1");
  });
});
