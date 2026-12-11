import { expect, test, type Locator, type Page } from "@playwright/test";
import { theme } from "../../theme";
import { AA_NORMAL, MIN_FOCUS_OUTLINE_PX, MIN_TOUCH_PX, MOBILE, contrastRatio } from "./a11y";
import { stubTiles } from "./tiles";

const DESKTOP = { width: 1280, height: 800 };
const DATE_TEXT = "資料更新:2026-12-10";
const INTRO_KEY = "reborn-map:intro-seen";
const MAX_TAB_PRESSES = 30;
const DISCLAIMER = "僅整理公開資訊,不構成投資建議,實際條件以品牌公布為準。";
const OSM_COPYRIGHT = "https://www.openstreetmap.org/copyright";
const GOV_DATASET = "https://data.gov.tw/dataset/22197";
const SOURCE_CODE = "https://github.com/lcijoyce622/engineer-reborn-map";
const TEXT_ON_GOLD = "rgb(90, 50, 0)";

const { shell, about } = theme.copy;

const styleOf = (locator: Locator, prop: "color" | "backgroundColor" | "backgroundImage") =>
  locator.evaluate((el, p) => getComputedStyle(el)[p], prop);

/** 文字對底色的對比;底色預設讀元素自己的 background-color */
async function contrastOf(text: Locator, background: Locator = text): Promise<number> {
  return contrastRatio(await styleOf(text, "color"), await styleOf(background, "backgroundColor"));
}

const pathOf = (page: Page) => new URL(page.url()).pathname;

async function expectPath(page: Page, pathname: string) {
  await expect(page).toHaveURL((url) => url.pathname === pathname);
}

async function overflowOf(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

type Focused = { name: string; outlineWidth: number; outlineStyle: string };

async function focusedNow(page: Page): Promise<Focused> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const s = getComputedStyle(el);
    return {
      name: el.getAttribute("aria-label") ?? el.innerText.trim(),
      outlineWidth: parseFloat(s.outlineWidth),
      outlineStyle: s.outlineStyle,
    };
  });
}

/** 從頁面最前面開始連按 Tab,記下每次的焦點;遇到 stopAt 就停(沒給就按滿次數) */
async function tabThrough(page: Page, stopAt?: string): Promise<Focused[]> {
  const seen: Focused[] = [];
  for (let i = 0; i < MAX_TAB_PRESSES; i += 1) {
    await page.keyboard.press("Tab");
    const now = await focusedNow(page);
    seen.push(now);
    if (stopAt !== undefined && now.name === stopAt) break;
  }
  return seen;
}

// 首頁是地圖頁:圖磚一律攔截,不打外網
test.beforeEach(async ({ page }) => {
  await stubTiles(page);
});

test.describe("版面外框", () => {
  test("UI-01 PC 頂欄看得到切換、日期、關於", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const banner = page.getByRole("banner");
    await expect(banner.getByRole("link", { name: shell.navMap, exact: true })).toBeVisible();
    await expect(banner.getByRole("link", { name: shell.navList, exact: true })).toBeVisible();
    const date = page.locator('[data-shell="data-date"]');
    await expect(date).toBeVisible();
    await expect(date).toHaveText(DATE_TEXT);
    await expect(banner.getByRole("link", { name: shell.aboutLink, exact: true })).toBeVisible();
    await expect(page.getByRole("navigation", { name: shell.tabsLabel })).toBeHidden();
  });

  test("UI-02 PC 目前那頁有標示", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const banner = page.getByRole("banner");
    const cases = [
      { path: "/", current: shell.navMap },
      { path: "/list/", current: shell.navList },
      { path: "/about/", current: shell.aboutLink },
    ];
    const names = [shell.navMap, shell.navList, shell.aboutLink];
    for (const { path, current } of cases) {
      await page.goto(path);
      for (const name of names) {
        const link = banner.getByRole("link", { name, exact: true });
        if (name === current) {
          await expect(link, `${path} ${name}`).toHaveAttribute("aria-current", "page");
          expect(await styleOf(link, "backgroundImage"), `${path} ${name}`).toContain("linear-gradient");
        } else {
          await expect(link, `${path} ${name}`).not.toHaveAttribute("aria-current");
          expect(await styleOf(link, "backgroundImage"), `${path} ${name}`).toBe("none");
        }
      }
    }
  });

  test("UI-03 M 手機頂欄只剩網站名稱、底部三分頁", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/");
    const banner = page.getByRole("banner");
    await expect(banner.getByText(shell.siteNameShort, { exact: true })).toBeVisible();
    await expect(page.getByRole("navigation", { name: shell.navLabel })).toBeHidden();
    await expect(page.locator('[data-shell="data-date"]')).toBeHidden();
    await expect(banner.getByRole("link", { name: shell.aboutLink, exact: true })).toBeHidden();
    const tabs = page.getByRole("navigation", { name: shell.tabsLabel });
    const links = tabs.getByRole("link");
    await expect(links).toHaveCount(3);
    for (const link of await links.all()) await expect(link).toBeVisible();
    expect(await links.allInnerTexts()).toEqual([shell.navMap, shell.navList, shell.navAbout]);
    await expect(tabs.getByRole("link", { name: shell.navMap, exact: true })).toHaveAttribute("aria-current", "page");
    const box = await tabs.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBe(MOBILE.height);
  });

  test("UI-04 關於頁有免責聲明全文和資料來源", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/about/");
    expect(about.disclaimer).toBe(DISCLAIMER);
    await expect(page.getByRole("heading", { level: 1, name: about.title, exact: true })).toBeVisible();
    await expect(page.getByText(DISCLAIMER, { exact: true })).toBeVisible();
    expect(await page.getByRole("heading", { level: 2 }).allInnerTexts()).toEqual([
      "這個網站在做什麼",
      "資料怎麼來",
      "免責聲明",
      "資料來源",
    ]);
    const sources = page.locator("section", { has: page.getByRole("heading", { level: 2, name: about.sourcesTitle, exact: true }) });
    const hrefs = await sources.getByRole("link").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    expect(hrefs).toContain(GOV_DATASET);
    expect(hrefs).toContain(OSM_COPYRIGHT);
    await expect(page).toHaveTitle("關於與免責聲明｜軟體工程師失業轉生地圖");
  });

  test("UI-05 頁尾內容和外連", async ({ page }) => {
    for (const { size, dateVisible } of [
      { size: MOBILE, dateVisible: true },
      { size: DESKTOP, dateVisible: false },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      const footer = page.getByRole("contentinfo");
      await expect(footer.getByRole("button", { name: shell.replayIntro, exact: true })).toBeVisible();
      for (const { name, href } of [
        { name: shell.osmCredit, href: OSM_COPYRIGHT },
        { name: shell.sourceCode, href: SOURCE_CODE },
      ]) {
        const link = footer.getByRole("link", { name, exact: true });
        await expect(link, `${size.width}px ${name}`).toBeVisible();
        await expect(link).toHaveAttribute("href", href);
        await expect(link).toHaveAttribute("target", "_blank");
        const rel = ((await link.getAttribute("rel")) ?? "").split(/\s+/);
        expect(rel).toContain("noopener");
        expect(rel).toContain("noreferrer");
      }
      const date = page.locator('[data-shell="footer-date"]');
      if (dateVisible) {
        await expect(date).toBeVisible();
        await expect(date).toHaveText(DATE_TEXT);
      } else {
        await expect(date).toBeHidden();
      }
    }
  });

  test("UI-06 M 不破版、44px、內容不被分頁擋住", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    for (const path of ["/", "/list/", "/about/"]) {
      await page.goto(path);
      expect(await overflowOf(page), path).toBeLessThanOrEqual(0);
      const footer = page.getByRole("contentinfo");
      const tabs = page.getByRole("navigation", { name: shell.tabsLabel });
      const heights = await Promise.all([
        ...(await footer.locator("button, a").all()),
        ...(await tabs.getByRole("link").all()),
      ].map((el) => el.evaluate((node) => ({ text: node.textContent, h: node.getBoundingClientRect().height }))));
      expect(heights.length, path).toBeGreaterThan(0);
      for (const { text, h } of heights) expect(h, `${path} ${text}`).toBeGreaterThanOrEqual(MIN_TOUCH_PX);

      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const lastLink = await footer.getByRole("link").last().boundingBox();
      const tabsBox = await tabs.boundingBox();
      expect((lastLink?.y ?? 0) + (lastLink?.height ?? 0), path).toBeLessThanOrEqual(tabsBox?.y ?? 0);
    }
  });

  test("UI-07 768px 斷點", async ({ page }) => {
    const phoneTabs = page.getByRole("navigation", { name: shell.tabsLabel });
    const topNav = page.getByRole("navigation", { name: shell.navLabel });

    await page.setViewportSize({ width: 767, height: 1024 });
    await page.goto("/");
    await expect(phoneTabs).toBeVisible();
    await expect(topNav).toBeHidden();
    expect(await overflowOf(page), "767px").toBeLessThanOrEqual(0);

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    await expect(topNav).toBeVisible();
    await expect(phoneTabs).toBeHidden();
    expect(await overflowOf(page), "768px").toBeLessThanOrEqual(0);
  });

  test("UI-08 頁籤、分頁的字夠清楚", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(DESKTOP);
    await page.goto("/list/");
    const banner = page.getByRole("banner");
    const idle = banner.getByRole("link", { name: shell.navMap, exact: true });
    const capsule = page.locator('[data-shell="data-date"]');
    const aboutLink = banner.getByRole("link", { name: shell.aboutLink, exact: true });

    expect(await contrastOf(idle), "沒選的頁籤").toBeGreaterThanOrEqual(AA_NORMAL);
    expect(await contrastOf(capsule), "資料更新膠囊").toBeGreaterThanOrEqual(AA_NORMAL);
    expect(await contrastOf(aboutLink), "關於連結").toBeGreaterThanOrEqual(AA_NORMAL);
    expect(await styleOf(banner.getByRole("link", { name: shell.navList, exact: true }), "color"), "目前頁籤").toBe(TEXT_ON_GOLD);

    await page.mouse.move(0, 0);
    const before = await styleOf(idle, "backgroundColor");
    await idle.hover();
    // 轉場壓到 0.01ms 仍是下一個畫面才套用,等底色換掉再量
    await expect.poll(() => styleOf(idle, "backgroundColor"), { message: "滑過底色" }).not.toBe(before);
    expect(await contrastOf(idle), "滑過").toBeGreaterThanOrEqual(AA_NORMAL);

    await page.mouse.move(0, 0);
    await page.goto("/list/");
    const focusedTab = (await tabThrough(page, shell.navMap)).at(-1);
    expect(focusedTab?.name).toBe(shell.navMap);
    expect(focusedTab?.outlineStyle).not.toBe("none");
    expect(focusedTab?.outlineWidth).toBeGreaterThanOrEqual(MIN_FOCUS_OUTLINE_PX);

    await page.setViewportSize(MOBILE);
    await page.goto("/");
    const tabs = page.getByRole("navigation", { name: shell.tabsLabel });
    for (const name of [shell.navMap, shell.navList]) {
      const link = tabs.getByRole("link", { name, exact: true });
      expect(await contrastOf(link, tabs), `手機分頁 ${name}`).toBeGreaterThanOrEqual(AA_NORMAL);
    }
  });

  test("ACT-01 PC 點頂欄切換頁面", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const banner = page.getByRole("banner");
    const listLink = banner.getByRole("link", { name: shell.navList, exact: true });
    await listLink.click();
    await expectPath(page, "/list/");
    await expect(page.getByRole("heading", { level: 1, name: theme.copy.list.heading, exact: true })).toBeVisible();
    await expect(listLink).toHaveAttribute("aria-current", "page");

    await banner.getByRole("link", { name: shell.aboutLink, exact: true }).click();
    await expectPath(page, "/about/");
    expect(pathOf(page)).toBe("/about/");

    await banner.getByRole("link", { name: shell.navMap, exact: true }).click();
    await expectPath(page, "/");
    expect(pathOf(page)).toBe("/");
  });

  test("ACT-02 M 點底部分頁切換頁面", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/");
    const tabs = page.getByRole("navigation", { name: shell.tabsLabel });
    const names = [shell.navMap, shell.navList, shell.navAbout];
    for (const { name, path } of [
      { name: shell.navList, path: "/list/" },
      { name: shell.navAbout, path: "/about/" },
      { name: shell.navMap, path: "/" },
    ]) {
      await tabs.getByRole("link", { name, exact: true }).click();
      await expectPath(page, path);
      expect(pathOf(page)).toBe(path);
      for (const other of names) {
        const link = tabs.getByRole("link", { name: other, exact: true });
        if (other === name) await expect(link, `${path} ${other}`).toHaveAttribute("aria-current", "page");
        else await expect(link, `${path} ${other}`).not.toHaveAttribute("aria-current");
      }
    }
  });

  test("ACT-04 重看開場清掉紀錄並回地圖", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/about/");
    await page.evaluate((key) => localStorage.setItem(key, "1"), INTRO_KEY);
    await page.getByRole("contentinfo").getByRole("button", { name: shell.replayIntro, exact: true }).click();
    await expectPath(page, "/");
    expect(await page.evaluate((key) => localStorage.getItem(key), INTRO_KEY)).toBeNull();
  });

  test("ACT-05 PC 只用鍵盤操作頂欄和頁尾", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    // 用內容只有文字的關於頁:首頁是地圖頁,篩選按鈕和地圖上的點會讓 Tab 超過上限才走到頁尾
    await page.goto("/about/");
    const expected = [shell.siteName, shell.navMap, shell.navList, shell.aboutLink, shell.replayIntro, shell.osmCredit, shell.sourceCode];
    const seen = await tabThrough(page);
    let cursor = 0;
    for (const focus of seen) {
      if (cursor < expected.length && focus.name === expected[cursor]) {
        expect(focus.outlineStyle, focus.name).not.toBe("none");
        expect(focus.outlineWidth, focus.name).toBeGreaterThanOrEqual(MIN_FOCUS_OUTLINE_PX);
        cursor += 1;
      }
    }
    expect(cursor, seen.map((f) => f.name).join(" > ")).toBe(expected.length);

    await page.goto("/");
    await tabThrough(page, shell.navList);
    await page.keyboard.press("Enter");
    await expectPath(page, "/list/");
    expect(pathOf(page)).toBe("/list/");

    await page.goto("/about/");
    await page.evaluate((key) => localStorage.setItem(key, "1"), INTRO_KEY);
    await tabThrough(page, shell.replayIntro);
    await page.keyboard.press("Enter");
    await expectPath(page, "/");
    expect(pathOf(page)).toBe("/");
    expect(await page.evaluate((key) => localStorage.getItem(key), INTRO_KEY)).toBeNull();
  });

  test("ACT-06 M 只用鍵盤操作底部分頁", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/");
    const seen = (await tabThrough(page, shell.navAbout)).map((f) => f.name);
    expect(seen).toContain(shell.navMap);
    expect(seen).toContain(shell.navList);
    expect(seen).toContain(shell.navAbout);
    await page.keyboard.press("Enter");
    await expectPath(page, "/about/");
    expect(pathOf(page)).toBe("/about/");
  });

  test("ERR-03 瀏覽器擋住儲存時按重看開場", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize(DESKTOP);
    await page.addInitScript(() => {
      Storage.prototype.removeItem = () => {
        throw new DOMException("blocked", "SecurityError");
      };
    });
    await page.goto("/about/");
    await page.getByRole("contentinfo").getByRole("button", { name: shell.replayIntro, exact: true }).click();
    await expectPath(page, "/");
    expect(pathOf(page)).toBe("/");
    expect(errors).toHaveLength(0);
  });

  test("ERR-04 本來就沒有看過紀錄時按重看開場", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize(DESKTOP);
    await page.goto("/about/");
    await page.evaluate(() => localStorage.clear());
    await page.getByRole("contentinfo").getByRole("button", { name: shell.replayIntro, exact: true }).click();
    await expectPath(page, "/");
    expect(pathOf(page)).toBe("/");
    expect(await page.evaluate((key) => localStorage.getItem(key), INTRO_KEY)).toBeNull();
    expect(errors).toHaveLength(0);
  });

  test("REG-03 範例頁只剩一條頂欄", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/design/");
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("main").getByRole("heading", { level: 1, name: "設計規範", exact: true })).toBeVisible();
  });
});
