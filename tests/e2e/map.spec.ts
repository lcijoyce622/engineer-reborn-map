import { expect, test, type Locator, type Page } from "@playwright/test";
import brandsFile from "../../data/fixtures/brands.sample.json";
import { moneyTierOf } from "../../lib/brands/derive";
import { formatMoney } from "../../lib/brands/format";
import type { Brand } from "../../lib/brands/types";
import { theme } from "../../theme";
import { MOBILE } from "./a11y";
import { blockTiles, stubTiles } from "./tiles";

const DESKTOP = { width: 1280, height: 800 };
const BRANDS = brandsFile.brands as Brand[];
const TOTAL = BRANDS.length;
const brandById = (id: string) => {
  const found = BRANDS.find((b) => b.id === id);
  if (!found) throw new Error(`範例資料沒有 ${id}`);
  return found;
};
const FRIED_KNIGHTS = brandById("fried-knights");
const POUROVER_BARD = brandById("pourover-bard");

const { map, mapError, empty, loading, shell } = theme.copy;
const { jobs, tiers } = theme.assets;

// AC-7:接近 DevTools「Slow 4G」
const SLOW_4G = { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 93_750 };
const SEE_POINTS_LIMIT_MS = 4000;
const MAX_CLUSTER_CLICKS = 20;
const SPIDERFY_SETTLE_MS = 300;

const pins = (page: Page) => page.locator(".map-pin");
const clusters = (page: Page) => page.locator(".map-cluster");
const mapArea = (page: Page) => page.locator("[data-map-area]");
const dialogOf = (page: Page) => page.getByRole("dialog");
const paramsOf = (page: Page) => new URL(page.url()).searchParams;
const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error("元素不在畫面上");
  return box;
};

/** 等地圖畫出點、縮放動畫結束 */
async function waitForMapIdle(page: Page) {
  await page.locator(".map-pin, .map-cluster").first().waitFor();
  await expect(page.locator(".leaflet-zoom-anim")).toHaveCount(0);
  await page.waitForTimeout(SPIDERFY_SETTLE_MS);
}

/** 打開地圖頁(圖磚攔截),等程式讀到網址 */
async function gotoMap(page: Page, path: string) {
  await stubTiles(page);
  await page.goto(path);
  await page.locator("main[data-url-ready]").waitFor({ state: "attached" });
}

/** 點的總數 = 單獨的點 + 每個合併點上的數字(半透明的攤開合併點不算) */
async function pointTotal(page: Page): Promise<number> {
  const single = await pins(page).count();
  const counts = await page
    .locator(".map-cluster-icon")
    .evaluateAll((els) =>
      els.filter((el) => Number(getComputedStyle(el).opacity) === 1).map((el) => Number(el.querySelector(".map-cluster-count")?.textContent)),
    );
  return single + counts.reduce((sum, n) => sum + n, 0);
}

/** 反覆點合併點,直到畫面上有 want 個單獨的點 */
async function expandUntilPins(page: Page, want: number) {
  for (let i = 0; i < MAX_CLUSTER_CLICKS && (await pins(page).count()) < want; i += 1) {
    await page.locator(".map-cluster-icon").first().click();
    await waitForMapIdle(page);
  }
  await expect(pins(page)).toHaveCount(want);
}

/** 設計 token 遮罩色(--background-color-overlay)換成瀏覽器的顏色寫法 */
async function overlayColor(page: Page): Promise<string> {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--background-color-overlay)";
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
}

/** 動畫放慢成 800 毫秒:比 usePresence 的保險時間(1 秒)短,量得到「動畫跑完才拿掉」 */
const SLOW_ANIMATION_MS = 800;
async function slowAnimations(page: Page) {
  await page.addStyleTag({ content: `*, *::before, *::after { animation-duration: ${SLOW_ANIMATION_MS}ms !important; }` });
}

/** 關閉中:動畫名稱對、跑到一半時面板和內容都還在,跑完才拿掉 */
async function expectClosingThenRemoved(page: Page, panelAnimation: string, brandName: string) {
  const closingPanel = page.locator('[role="dialog"][data-closing]');
  await expect(closingPanel).toHaveCount(1);
  expect(await animationNames(closingPanel)).toContain(panelAnimation);
  expect(await animationNames(page.locator("[data-panel-backdrop][data-closing]"))).toContain("fade-out");
  await page.waitForTimeout(SLOW_ANIMATION_MS / 2);
  await expect(closingPanel).toHaveCount(1);
  await expect(closingPanel.locator("[data-dialog-title]")).toHaveText(brandName);
  await expect(closingPanel.locator("[data-field]").first()).toBeVisible();
  await expect(dialogOf(page)).toHaveCount(0, { timeout: SLOW_ANIMATION_MS * 2 });
  await expect(page.locator("[data-panel-backdrop]")).toHaveCount(0);
}

/** 元素上正在跑的動畫名稱 */
const animationNames = (locator: Locator) =>
  locator.evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName));

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

test.describe("地圖頁(電腦)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP);
  });

  test("UI-01 看得到全部品牌,密集處合併成數字", async ({ page }) => {
    await gotoMap(page, "/");
    await waitForMapIdle(page);
    expect(await clusters(page).count()).toBeGreaterThanOrEqual(1);
    expect(await pointTotal(page)).toBe(TOTAL);
  });

  test("UI-02 放大後分開,座標相同的也分得開", async ({ page }) => {
    await gotoMap(page, "/?industry=drink,coffee");
    await waitForMapIdle(page);
    await expect(clusters(page)).toHaveCount(1);
    await expect(page.locator(".map-cluster-count")).toHaveText("3");
    await expandUntilPins(page, 3);
    const corners = await pins(page).evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return `${Math.round(r.left)},${Math.round(r.top)}`;
      }),
    );
    expect(new Set(corners).size).toBe(3);
  });

  test("UI-03 篩選咖啡後只剩咖啡品牌", async ({ page }) => {
    await gotoMap(page, "/");
    await waitForMapIdle(page);
    await page.locator("aside").getByRole("button", { name: jobs.coffee.label, exact: true }).click();
    await expect.poll(() => pointTotal(page)).toBe(1);
    await expect(pins(page)).toHaveCount(1);
    await expect(page.locator(".leaflet-marker-icon").filter({ has: pins(page) })).toHaveAttribute("title", POUROVER_BARD.name);
    expect(paramsOf(page).get("industry")).toBe("coffee");
  });

  test("UI-04、UI-05 點點跳小卡,打開面板,Esc 後焦點回到小卡按鈕", async ({ page }) => {
    await gotoMap(page, "/?industry=fried");
    await waitForMapIdle(page);
    await pins(page).click();
    const card = page.locator(".leaflet-popup [data-map-card]");
    await expect(card).toBeVisible();
    await expect(card).toContainText(FRIED_KNIGHTS.name);
    await expect(card).toContainText(jobs.fried.label);
    await expect(card).toContainText(tiers[moneyTierOf(FRIED_KNIGHTS)].label);
    await expect(card).toContainText(theme.copy.brand.totalInvestment);
    await expect(card).toContainText(formatMoney(FRIED_KNIGHTS.fees.totalInvestment));

    await card.getByRole("button", { name: map.viewDetail }).click();
    await expect(dialogOf(page)).toBeVisible();
    await expect(dialogOf(page).getByRole("heading", { level: 2 })).toHaveText(FRIED_KNIGHTS.name);
    expect(paramsOf(page).get("brand")).toBe("fried-knights");

    await page.keyboard.press("Escape");
    await expect(dialogOf(page)).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
    await expect.poll(() => page.evaluate(() => document.activeElement?.textContent)).toBe(map.viewDetail);
  });

  test("UI-06 清單頁不下載地圖程式和圖磚", async ({ browser }) => {
    async function scan(path: string) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const tileRequests: string[] = [];
      const bodies: Promise<boolean>[] = [];
      page.on("request", (r) => {
        if (r.url().startsWith("https://tile.openstreetmap.org/")) tileRequests.push(r.url());
      });
      page.on("response", (r) => {
        const type = r.request().resourceType();
        if (type === "script" || type === "stylesheet") bodies.push(r.text().then((t) => t.includes("leaflet-container")).catch(() => false));
      });
      await stubTiles(page);
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const hits = (await Promise.all(bodies)).filter(Boolean).length;
      await context.close();
      return { tileRequests: tileRequests.length, hits };
    }
    const list = await scan("/list/");
    expect(list.tileRequests).toBe(0);
    expect(list.hits).toBe(0);
    const mapPage = await scan("/");
    expect(mapPage.hits).toBeGreaterThanOrEqual(1);
  });

  test("UI-07 圖磚被擋時顯示錯誤,按改看清單帶著篩選到清單頁", async ({ page }) => {
    await blockTiles(page);
    await page.goto("/?industry=coffee");
    const failed = page.locator("[data-map-failed]");
    await expect(failed.getByText(mapError.body)).toBeVisible();
    await expect(failed.getByRole("button", { name: mapError.retry })).toBeVisible();
    await failed.getByRole("link", { name: mapError.toList }).click();
    await expect(page).toHaveURL(/\/list\/\?industry=coffee$/);
  });

  test("UI-08 失敗時按重新載入會重新整理", async ({ page }) => {
    await blockTiles(page);
    await page.goto("/");
    const retry = page.locator("[data-map-failed]").getByRole("button", { name: mapError.retry });
    await expect(retry).toBeVisible();
    const reloaded = page.waitForEvent("load");
    await retry.click();
    await reloaded;
  });

  test("UI-11 右下角有 OpenStreetMap 標示", async ({ page }) => {
    await gotoMap(page, "/");
    await waitForMapIdle(page);
    const credit = page.locator(".leaflet-control-attribution");
    await expect(credit).toContainText(shell.osmCredit);
    const c = await boxOf(credit);
    const m = await boxOf(mapArea(page));
    expect(Math.abs(c.x + c.width - (m.x + m.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(c.y + c.height - (m.y + m.height))).toBeLessThanOrEqual(1);
    await expect(credit.getByRole("link", { name: shell.osmCredit })).toHaveAttribute("href", "https://www.openstreetmap.org/copyright");
  });

  test("UI-12 常駐改看清單連結帶著篩選,整顆在地圖左下", async ({ page }) => {
    await gotoMap(page, "/?industry=coffee");
    await waitForMapIdle(page);
    const link = page.locator("[data-map-to-list]");
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/list/?industry=coffee");
    await expectInCorner(page, link, "bottom-left");
  });

  test("UI-13 左側篩選、右邊地圖", async ({ page }) => {
    await gotoMap(page, "/");
    const aside = await boxOf(page.locator("main aside"));
    const area = await boxOf(mapArea(page));
    expect(aside.width).toBe(288);
    expect(area.x).toBeGreaterThanOrEqual(aside.x + aside.width);
    expect(area.y + area.height).toBeLessThanOrEqual(DESKTOP.height);
  });

  test("UI-15 詳細面板表格框線完整(電腦)", async ({ page }) => {
    for (const path of ["/list/?brand=pearl-lab", "/?brand=pearl-lab"]) {
      await gotoMap(page, path);
      await expectFieldFrames(page);
    }
  });

  test("UI-16 電腦面板外有遮罩,點遮罩關閉、焦點回到小卡按鈕(AC-10)", async ({ page }) => {
    await gotoMap(page, "/?industry=fried");
    await waitForMapIdle(page);
    await pins(page).click();
    await page.locator(".leaflet-popup").getByRole("button", { name: map.viewDetail }).click();
    await expect(dialogOf(page)).toBeVisible();
    const backdrop = page.locator("[data-panel-backdrop]");
    await expect(backdrop).toBeVisible();
    await expect(backdrop).toHaveCSS("background-color", await overlayColor(page));
    await page.mouse.click(200, 400);
    await expect(dialogOf(page)).toHaveCount(0);
    await expect(backdrop).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
    await expect.poll(() => page.evaluate(() => document.activeElement?.textContent)).toBe(map.viewDetail);
  });

  test("UI-20 電腦點遮罩關閉:遮罩淡出、面板往右滑出,內容跟著滑出,動畫跑完才拿掉(AC-11)", async ({ page }) => {
    await gotoMap(page, "/?brand=fried-knights");
    await expect(dialogOf(page)).toBeVisible();
    await dialogOf(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await slowAnimations(page);
    await page.mouse.click(200, 400);
    await expect.poll(() => paramsOf(page).has("brand")).toBe(false);
    await expectClosingThenRemoved(page, "panel-out-right", FRIED_KNIGHTS.name);
  });

  test("UI-21 電腦開了減少動態:按關閉按鈕,關閉中的面板只淡出(AC-11)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await gotoMap(page, "/?brand=fried-knights");
    await expect(dialogOf(page)).toBeVisible();
    await slowAnimations(page);
    await dialogOf(page).getByRole("button", { name: theme.copy.ui.close }).click();
    await expectClosingThenRemoved(page, "fade-out", FRIED_KNIGHTS.name);
  });

  test("STATE-01 載入中先顯示底色和文字,地圖程式載好就拿掉、不等圖磚", async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("data-map-loading");
    expect(html).toContain(loading[0]);
    await stubTiles(page, 10_000);
    await page.goto("/");
    await page.locator(".map-pin, .map-cluster").first().waitFor();
    await expect(page.locator("[data-map-loading]")).toHaveCount(0);
    expect(await page.locator(".leaflet-tile-loaded").count()).toBe(0);
  });

  test("STATE-02 篩選後沒有點時疊空結果文字", async ({ page }) => {
    await gotoMap(page, `/?q=${encodeURIComponent("不存在的品牌zzz")}`);
    await expect(page.getByText(empty.body)).toBeVisible();
    await expect(pins(page)).toHaveCount(0);
    await expect(clusters(page)).toHaveCount(0);
    await page.locator("[data-map-area]").getByRole("button", { name: empty.action }).click();
    await waitForMapIdle(page);
    expect(await pointTotal(page)).toBe(TOTAL);
  });

  test("ACT-01 鍵盤可以打開小卡", async ({ page }) => {
    await gotoMap(page, "/?industry=fried");
    await waitForMapIdle(page);
    await page.locator(".leaflet-marker-icon[role=button]").filter({ has: pins(page) }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".leaflet-popup")).toContainText(FRIED_KNIGHTS.name);
  });

  test("ACT-02 分享網址直接打開面板", async ({ page }) => {
    await gotoMap(page, "/?brand=fried-knights");
    await expect(dialogOf(page).getByRole("heading", { level: 2 })).toHaveText(FRIED_KNIGHTS.name);
  });

  test("ACT-03 按上一頁先關面板", async ({ page }) => {
    await gotoMap(page, "/?industry=fried");
    await waitForMapIdle(page);
    await pins(page).click();
    await page.locator(".leaflet-popup").getByRole("button", { name: map.viewDetail }).click();
    await expect(dialogOf(page)).toBeVisible();
    await page.goBack();
    await expect(dialogOf(page)).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("ERR-01 brand 指到不存在的品牌", async ({ page }) => {
    await gotoMap(page, "/?brand=nope");
    await waitForMapIdle(page);
    await expect(dialogOf(page)).toHaveCount(0);
    expect(await pointTotal(page)).toBe(TOTAL);
  });

  test("ERR-02 網址參數亂填當成沒篩選", async ({ page }) => {
    await gotoMap(page, "/?industry=xxx&tier=yyy");
    await waitForMapIdle(page);
    expect(await pointTotal(page)).toBe(TOTAL);
  });

  test("ERR-03 打開地圖頁主控台沒有錯誤", async ({ page }) => {
    const errors = collectErrors(page);
    await gotoMap(page, "/");
    await waitForMapIdle(page);
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("ERR-04 職業圖示載不到時點還在、沒有破圖", async ({ page }) => {
    await page.route("**/theme/default/jobs/**", (route) => route.abort());
    await gotoMap(page, "/");
    await waitForMapIdle(page);
    expect(await pointTotal(page)).toBe(TOTAL);
    await expect(page.locator(".map-pin img")).toHaveCount(0);
  });
});

test.describe("地圖頁(手機)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(MOBILE);
  });

  async function expectSheetAboveTabs(page: Page) {
    const sheet = dialogOf(page);
    await expect(sheet).toHaveAttribute("data-snap", "full");
    // 等進場動畫(往上位移 8px)跑完再量位置
    await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const tabs = page.getByRole("navigation", { name: shell.tabsLabel });
    await expect(tabs).toBeVisible();
    const s = await boxOf(sheet);
    const t = await boxOf(tabs);
    expect(Math.abs(s.y + s.height - t.y)).toBeLessThanOrEqual(1);
    const tabsOnTop = await tabs.evaluate((nav) => {
      const r = nav.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 4);
      return hit !== null && nav.contains(hit);
    });
    expect(tabsOnTop).toBe(true);
    // 面板的陰影往下延伸:分頁的層級要比面板高,陰影才不會蓋到分頁(陰影不算元素,elementFromPoint 量不到)
    const z = (locator: Locator) => locator.evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(await z(tabs)).toBeGreaterThan(await z(sheet));
    const sheetOnTop = await sheet.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return hit !== null && el.contains(hit);
    });
    expect(sheetOnTop).toBe(true);
  }

  test("UI-09 地圖佔滿、點了從下方拉起面板、底部分頁還在", async ({ page }) => {
    await gotoMap(page, "/?industry=fried");
    await waitForMapIdle(page);
    const header = await boxOf(page.getByRole("banner"));
    const tabs = await boxOf(page.getByRole("navigation", { name: shell.tabsLabel }));
    const area = await boxOf(mapArea(page));
    expect(Math.abs(area.y - (header.y + header.height))).toBeLessThanOrEqual(1);
    expect(Math.abs(area.y + area.height - tabs.y)).toBeLessThanOrEqual(1);

    await pins(page).click();
    await expect(dialogOf(page)).toBeVisible();
    await expect(page.locator(".leaflet-popup")).toHaveCount(0);
    expect(paramsOf(page).get("brand")).toBe("fried-knights");
    await expectSheetAboveTabs(page);
  });

  test("UI-18 手機篩選按鈕整顆在地圖右上", async ({ page }) => {
    await gotoMap(page, "/");
    await waitForMapIdle(page);
    await expectInCorner(page, page.locator("[data-map-filter-button]"), "top-right");
    await expectInCorner(page, page.locator("[data-map-to-list]"), "bottom-left");
  });

  test("UI-19 手機面板外有遮罩、不蓋住底部分頁,點遮罩關閉(AC-10、AC-6)", async ({ page }) => {
    await gotoMap(page, "/?industry=fried");
    await waitForMapIdle(page);
    await pins(page).click();
    await expect(dialogOf(page)).toBeVisible();
    const backdrop = page.locator("[data-panel-backdrop]");
    await expect(backdrop).toBeVisible();
    const b = await boxOf(backdrop);
    const tabs = await boxOf(page.getByRole("navigation", { name: shell.tabsLabel }));
    expect(Math.abs(b.y + b.height - tabs.y)).toBeLessThanOrEqual(1);
    // 面板 85% 高、底邊在分頁上方,只剩最上面頂欄那一條是遮罩
    await page.mouse.click(MOBILE.width / 2, 30);
    await expect(dialogOf(page)).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
  });

  test("UI-22 手機點遮罩關閉:遮罩淡出、面板往下滑出,內容跟著滑出(AC-11)", async ({ page }) => {
    await gotoMap(page, "/?brand=fried-knights");
    await expect(dialogOf(page)).toBeVisible();
    await dialogOf(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await slowAnimations(page);
    await page.mouse.click(MOBILE.width / 2, 30);
    await expectClosingThenRemoved(page, "sheet-out-down", FRIED_KNIGHTS.name);
  });

  test("UI-23 手機開了減少動態:按 Esc,關閉中的面板只淡出(AC-11)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await gotoMap(page, "/?brand=fried-knights");
    await expect(dialogOf(page)).toBeVisible();
    await slowAnimations(page);
    await page.keyboard.press("Escape");
    await expectClosingThenRemoved(page, "fade-out", FRIED_KNIGHTS.name);
  });

  test("UI-17 手機分享網址打開面板也停在分頁上方", async ({ page }) => {
    await gotoMap(page, "/?brand=fried-knights");
    await expect(dialogOf(page)).toBeVisible();
    await expectSheetAboveTabs(page);
  });

  test("UI-15 詳細面板表格框線完整(手機)", async ({ page }) => {
    for (const path of ["/list/?brand=pearl-lab", "/?brand=pearl-lab"]) {
      await gotoMap(page, path);
      await expectFieldFrames(page);
    }
  });

  test("UI-10 4G 網速 4 秒內看到點", async ({ browser }) => {
    const context = await browser.newContext({ viewport: MOBILE });
    const page = await context.newPage();
    await stubTiles(page);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", SLOW_4G);
    const start = Date.now();
    await page.goto("/", { waitUntil: "commit" });
    await page.locator(".map-pin, .map-cluster").first().waitFor({ timeout: 20_000 });
    await expect(page.locator("[data-map-loading]")).toHaveCount(0, { timeout: 20_000 });
    const elapsed = Date.now() - start;
    console.log(`UI-10 看到點:${elapsed} 毫秒`);
    expect(elapsed).toBeLessThanOrEqual(SEE_POINTS_LIMIT_MS);
    await context.close();
  });
});

/** 疊在地圖上的按鈕:整顆在地圖區裡面,貼著指定的角落(離邊 ≤ 16px),而且沒有被別的東西蓋住 */
async function expectInCorner(page: Page, target: Locator, corner: "bottom-left" | "top-right") {
  const t = await boxOf(target);
  const m = await boxOf(mapArea(page));
  expect(t.x).toBeGreaterThanOrEqual(m.x);
  expect(t.y).toBeGreaterThanOrEqual(m.y);
  expect(t.x + t.width).toBeLessThanOrEqual(m.x + m.width);
  expect(t.y + t.height).toBeLessThanOrEqual(m.y + m.height);
  if (corner === "bottom-left") {
    expect(t.x - m.x).toBeLessThanOrEqual(16);
    expect(m.y + m.height - (t.y + t.height)).toBeLessThanOrEqual(16);
  } else {
    expect(m.x + m.width - (t.x + t.width)).toBeLessThanOrEqual(16);
    expect(t.y - m.y).toBeLessThanOrEqual(16);
  }
  const onTop = await target.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit !== null && el.contains(hit);
  });
  expect(onTop).toBe(true);
}

/** 「轉生費用」「職業情報」兩個表格:四邊 2px 框線,左欄底色在框線裡面 */
async function expectFieldFrames(page: Page) {
  const dls = dialogOf(page).locator("dl");
  await expect(dls).toHaveCount(2);
  for (const dl of await dls.all()) {
    const result = await dl.evaluate((el) => {
      const probe = document.createElement("span");
      probe.style.color = "var(--cream-300)";
      document.body.append(probe);
      const cream300 = getComputedStyle(probe).color;
      probe.remove();
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      const dt = el.querySelector("dt")?.getBoundingClientRect();
      return {
        widths: [style.borderTopWidth, style.borderLeftWidth, style.borderBottomWidth, style.borderRightWidth],
        color: style.borderLeftColor,
        cream300,
        overflow: style.overflow,
        dtInsetLeft: dt ? dt.left - box.left : -1,
        dtInsetTop: dt ? dt.top - box.top : -1,
      };
    });
    expect(result.widths).toEqual(["2px", "2px", "2px", "2px"]);
    expect(result.color).toBe(result.cream300);
    expect(result.overflow).toBe("hidden");
    expect(result.dtInsetLeft).toBeGreaterThanOrEqual(2);
    expect(result.dtInsetTop).toBeGreaterThanOrEqual(2);
  }
}
