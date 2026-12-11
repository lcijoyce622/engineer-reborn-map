import { expect, test, type Locator, type Page } from "@playwright/test";
import brandsFile from "../../data/fixtures/brands.sample.json";
import { theme } from "../../theme";
import { AA_NORMAL, MIN_FOCUS_OUTLINE_PX, MIN_TOUCH_PX, MOBILE, contrastRatio } from "./a11y";

const DESKTOP = { width: 1280, height: 800 };
const MAX_TAB_PRESSES = 30;
const FILTER_UPDATE_LIMIT_MS = 100;
const MAX_NAME_WIDTH_PX = 192;
const GOLD_FRANCHISE_URL = "https://pearl-lab.example.com/franchise";
const BY_TOTAL_INVESTMENT = [
  "guava-lab",
  "mold-eggcake",
  "teatime-pearl",
  "fried-knights",
  "dawn-breakfast",
  "sample-braised",
  "pearl-lab",
  "sample-beauty",
  "allday-mart",
  "sample-dessert",
  "pourover-bard",
  "auto-laundry",
  "burger-temple",
  "sample-hotpot",
  "sample-fitness",
  "donshan-duck",
  "sample-bento",
  "sample-education",
  "sample-image",
  "sample-noodles",
];
const BY_FRANCHISE_FEE = [
  "fried-knights",
  "sample-bento",
  "pearl-lab",
  "sample-education",
  "allday-mart",
  "auto-laundry",
  "burger-temple",
  "dawn-breakfast",
  "donshan-duck",
  "guava-lab",
  "mold-eggcake",
  "pourover-bard",
  "sample-beauty",
  "sample-braised",
  "sample-dessert",
  "sample-fitness",
  "sample-hotpot",
  "sample-image",
  "sample-noodles",
  "teatime-pearl",
];
const BY_STORE_COUNT = [
  "auto-laundry",
  "pearl-lab",
  "allday-mart",
  "burger-temple",
  "fried-knights",
  "dawn-breakfast",
  "teatime-pearl",
  "donshan-duck",
  "pourover-bard",
  "guava-lab",
  "mold-eggcake",
  "sample-beauty",
  "sample-bento",
  "sample-braised",
  "sample-dessert",
  "sample-education",
  "sample-fitness",
  "sample-hotpot",
  "sample-image",
  "sample-noodles",
];
const BY_FETCHED_AT = [
  "guava-lab",
  "donshan-duck",
  "mold-eggcake",
  "allday-mart",
  "burger-temple",
  "fried-knights",
  "auto-laundry",
  "teatime-pearl",
  "pearl-lab",
  "pourover-bard",
  "sample-beauty",
  "sample-bento",
  "sample-braised",
  "sample-dessert",
  "sample-education",
  "sample-fitness",
  "sample-hotpot",
  "sample-image",
  "sample-noodles",
  "dawn-breakfast",
];
const TOTAL_BRANDS = brandsFile.brands.length;
const COUNT_ALL = `符合 ${TOTAL_BRANDS} / 全部 ${TOTAL_BRANDS} 個品牌`;

const { filters, list, empty, brand: brandCopy, ui, shell } = theme.copy;
const { jobs, tiers } = theme.assets;
const DRINK = jobs.drink.label;
const FRIED = jobs.fried.label;
const SEVERANCE = tiers.severance.label;

const rowIds = (page: Page) =>
  page.locator("tbody tr[data-brand-id]").evaluateAll((rows) => rows.map((r) => r.getAttribute("data-brand-id")));
const cards = (page: Page) => page.locator("li [data-brand-id]");
const searchOf = (page: Page) => new URL(page.url()).search;
const paramsOf = (page: Page) => new URL(page.url()).searchParams;
const dialogOf = (page: Page) => page.getByRole("dialog");
const sortSelect = (page: Page) => page.getByLabel(list.sortLabel);
const searchBox = (page: Page) => page.getByLabel(list.searchLabel, { exact: true });
const chip = (scope: Page | Locator, name: string) => scope.getByRole("button", { name, exact: true });
const desktopCount = (page: Page) => page.locator("aside [data-filter-count]");
const openFiltersButton = (page: Page) => page.locator("[data-open-filters]");
const closeButton = (scope: Page | Locator) => scope.getByRole("button", { name: ui.close, exact: true });
/** 打開清單頁,等程式接上畫面、套用完網址上的篩選和面板(main 上的 data-url-ready)才往下;關掉 JavaScript 的測試不用 */
async function gotoList(page: Page, path: string) {
  await page.goto(path);
  await page.locator("main[data-url-ready]").waitFor({ state: "attached" });
}
const overflowOf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const styleOf = (locator: Locator, prop: "color" | "backgroundColor") =>
  locator.evaluate((el, p) => getComputedStyle(el)[p], prop);
const contrastOf = async (text: Locator, background: Locator) =>
  contrastRatio(await styleOf(text, "color"), await styleOf(background, "backgroundColor"));

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

type Focused = { tag: string; text: string; brandId: string | null; outlineWidth: number };

async function focusedNow(page: Page): Promise<Focused> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    return {
      tag: el.tagName,
      text: el.innerText.trim(),
      brandId: el.getAttribute("data-brand-id"),
      outlineWidth: parseFloat(getComputedStyle(el).outlineWidth),
    };
  });
}

async function tabUntil(page: Page, match: (f: Focused) => boolean, key = "Tab"): Promise<Focused> {
  for (let i = 0; i < MAX_TAB_PRESSES; i += 1) {
    await page.keyboard.press(key);
    const now = await focusedNow(page);
    if (match(now)) return now;
  }
  throw new Error(`按 ${MAX_TAB_PRESSES} 次 ${key} 還沒找到目標`);
}

async function openBrand(page: Page, id: string) {
  await gotoList(page, `/list/?brand=${id}`);
  await expect(dialogOf(page)).toBeVisible();
}

test.describe("清單頁:介面", () => {
  test("UI-01 電腦清單表格與預設排序", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    expect(await page.locator("thead th").allInnerTexts()).toEqual([
      list.colName,
      list.colJob,
      list.colTier,
      list.colFranchiseFee,
      list.colTotalInvestment,
      list.colStoreCount,
      list.colCity,
    ]);
    expect(await rowIds(page)).toEqual(BY_TOTAL_INVESTMENT);
    await expect(desktopCount(page)).toHaveText(COUNT_ALL);
    await expect(sortSelect(page)).toHaveValue("totalInvestmentAsc");
    await expect(sortSelect(page).locator("option:checked")).toHaveText(list.sortTotalInvestmentAsc);
    const name = page.locator('tr[data-brand-id="guava-lab"] button[data-brand-id]');
    const box = await name.boundingBox();
    const lineHeight = await name.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
    expect(box?.width ?? Infinity).toBeLessThanOrEqual(MAX_NAME_WIDTH_PX);
    expect(box?.height ?? 0).toBeGreaterThan(lineHeight);
    expect(await overflowOf(page)).toBeLessThanOrEqual(0);
  });

  test("UI-02 面板金額、原文、未公開與不顯示的列", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await openBrand(page, "pearl-lab");
    const dialog = dialogOf(page);
    const value = (field: string) => dialog.locator(`[data-field="${field}"] [data-value]`);
    const raw = (field: string) => dialog.locator(`[data-field="${field}"] [data-raw]`);
    await expect(value("totalInvestment")).toHaveText("80–120 萬");
    await expect(raw("totalInvestment")).toHaveText("官網原文:「總投資 80–120 萬」");
    await expect(value("deposit")).toHaveText("10 萬");
    await expect(value("royalty")).toHaveText("未公開");
    await expect(value("fitout")).toHaveText("未公開");
    await expect(raw("fitout")).toHaveText("官網原文:「裝潢設備 洽詢」");
    await expect(value("area")).toHaveText("10–20 坪");
    await expect(dialog.locator("[data-company]")).toHaveText("範例珍奶實驗室股份有限公司 · 統一編號 12345678");
    await expect(value("storeCount")).toHaveText("直營 5／加盟 40");
    await expect(value("briefing")).toHaveText("2027-01-15 臺北市範例會議中心(以官網為準)");

    await openBrand(page, "donshan-duck");
    const duck = brandsFile.brands.find((b) => b.id === "donshan-duck");
    await expect(value("totalInvestment")).toHaveText("未公開");
    await expect(raw("totalInvestment")).toHaveText("官網原文:「洽詢」");
    await expect(dialog.locator("[data-company]")).toHaveText(duck?.company.name ?? "");
    await expect(dialog.locator("[data-company]")).not.toContainText("統一編號");
    await expect(dialog.locator('[data-field="area"]')).toHaveCount(0);
    await expect(dialog.locator('[data-field="briefing"]')).toHaveCount(0);
  });

  test("UI-03 面板的聯絡方式和連結", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await openBrand(page, "pearl-lab");
    const dialog = dialogOf(page);
    const contact = (name: string) => dialog.locator(`[data-contact="${name}"]`);
    await expect(contact("franchise")).toHaveText(brandCopy.franchiseLink);
    await expect(contact("franchise")).toHaveAttribute("href", GOLD_FRANCHISE_URL);
    await expect(contact("phone")).toHaveAttribute("href", "tel:0200000000");
    await expect(contact("phone")).toHaveText("加盟專線 02-0000-0000");
    await expect(contact("line")).toHaveAttribute("href", "https://line.pearl-lab.example.com/");
    await expect(contact("email")).toHaveAttribute("href", "mailto:franchise@pearl-lab.example.com");
    await expect(dialog.locator("[data-source]")).toHaveAttribute("href", GOLD_FRANCHISE_URL);
    await expect(dialog.locator("[data-fetched-at]")).toContainText("2026-12-09");
    await expect(dialog).toContainText(theme.copy.about.disclaimer);
    const rels = await dialog.locator('a[target="_blank"]').evaluateAll((els) => els.map((el) => el.getAttribute("rel") ?? ""));
    expect(rels.length).toBeGreaterThan(0);
    for (const rel of rels) {
      expect(rel).toContain("noopener");
      expect(rel).toContain("noreferrer");
    }

    await openBrand(page, "donshan-duck");
    for (const name of ["phone", "line", "email"]) await expect(contact(name)).toHaveCount(0);
  });

  test("UI-04 過時品牌在清單和面板都看得到", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    await expect(page.locator('tr[data-brand-id="dawn-breakfast"] [data-stale]')).toHaveText(list.stale);
    await expect(page.locator('tbody tr[data-brand-id]:not([data-brand-id="dawn-breakfast"]) [data-stale]')).toHaveCount(0);
    await openBrand(page, "dawn-breakfast");
    await expect(page.locator("[data-stale-notice]")).toHaveText("資料可能過時(最後成功更新 2026-11-13)");
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/");
    await expect(page.locator('li [data-brand-id="dawn-breakfast"] [data-stale]')).toHaveText(list.stale);
  });

  test("UI-05 關掉 JavaScript 看得到完整清單", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      baseURL: test.info().project.use.baseURL,
      viewport: DESKTOP,
    });
    const page = await context.newPage();
    await page.goto("/list/?industry=drink");
    expect(await rowIds(page)).toHaveLength(TOTAL_BRANDS);
    const names = await page.locator("tbody tr[data-brand-id] button[data-brand-id]").allInnerTexts();
    expect(names).toEqual(expect.arrayContaining(brandsFile.brands.map((b) => b.name)));
    await expect(desktopCount(page)).toHaveText(COUNT_ALL);
    await context.close();
  });

  test("M-UI-06 手機卡片欄位、長名字、不破版", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/");
    await expect(page.locator("table")).toBeHidden();
    await expect(cards(page)).toHaveCount(TOTAL_BRANDS);
    const pearl = page.locator('li [data-brand-id="pearl-lab"]');
    await expect(pearl).toContainText(jobs.drink.label);
    await expect(pearl).toContainText(tiers.savings.label);
    await expect(pearl).toContainText("臺北市 · 加盟金 15 萬");
    await expect(pearl).toContainText("80–120 萬");
    const name = page.locator('li [data-brand-id="guava-lab"] [data-card-name]');
    const box = await name.boundingBox();
    const lineHeight = await name.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
    expect(box?.height ?? Infinity).toBeLessThanOrEqual(2 * lineHeight + 1);
    expect(await overflowOf(page)).toBeLessThanOrEqual(0);
  });

  test("UI-07 手機觸控大小、焦點框、文字對比", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/");
    const heightOf = async (l: Locator) => (await l.boundingBox())?.height ?? 0;
    for (const target of [openFiltersButton(page), searchBox(page), sortSelect(page), cards(page).first()]) {
      expect(await heightOf(target)).toBeGreaterThanOrEqual(MIN_TOUCH_PX);
    }
    await openFiltersButton(page).click();
    for (const el of await dialogOf(page).locator("button").all()) {
      expect(await heightOf(el)).toBeGreaterThanOrEqual(MIN_TOUCH_PX);
    }
    await closeButton(dialogOf(page)).click();
    await gotoList(page, "/list/?brand=pearl-lab");
    // 面板進場時有位移動畫,量到的高度會有小數誤差;等動畫跑完再量
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
    for (const el of await dialogOf(page).locator("a, button").all()) {
      expect(await heightOf(el)).toBeGreaterThanOrEqual(MIN_TOUCH_PX);
    }
    await page.keyboard.press("Tab");
    expect((await focusedNow(page)).outlineWidth).toBeGreaterThanOrEqual(MIN_FOCUS_OUTLINE_PX);

    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    const frame = page.locator("table").locator("xpath=..");
    const head = page.locator("thead th").first();
    expect(await contrastOf(head, head)).toBeGreaterThanOrEqual(AA_NORMAL);
    const stale = page.locator("[data-stale]").first();
    expect(await contrastOf(stale, frame)).toBeGreaterThanOrEqual(AA_NORMAL);
    const unknown = page.locator('tr[data-brand-id="donshan-duck"] td').nth(4);
    await expect(unknown).toHaveText("未公開");
    expect(await contrastOf(unknown, frame)).toBeGreaterThanOrEqual(AA_NORMAL);
  });
});

test.describe("清單頁:狀態", () => {
  test("STATE-01 面板開著時點篩選的位置:點到遮罩,面板關閉、篩選不變(T-008 AC-10)", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/?industry=drink");
    await page.locator('tr[data-brand-id="pearl-lab"] button[data-brand-id]').click();
    await expect(dialogOf(page)).toBeVisible();
    const backdrop = page.locator("[data-panel-backdrop]");
    await expect(backdrop).toBeVisible();
    const target = await chip(page, FRIED).boundingBox();
    if (!target) throw new Error("篩選按鈕不在畫面上");
    await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2);
    await expect(dialogOf(page)).toHaveCount(0);
    await expect(backdrop).toHaveCount(0);
    expect(searchOf(page)).toBe("?industry=drink");
    expect((await focusedNow(page)).brandId).toBe("pearl-lab");
  });

  test("STATE-02 手機篩選整頁:不套用就關、再打開", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/?industry=drink");
    await openFiltersButton(page).click();
    await chip(dialogOf(page), FRIED).click();
    await closeButton(dialogOf(page)).click();
    await expect(cards(page)).toHaveCount(2);
    expect(paramsOf(page).get("industry")).toBe("drink");
    await openFiltersButton(page).click();
    await expect(chip(dialogOf(page), DRINK)).toHaveAttribute("aria-pressed", "true");
    await expect(chip(dialogOf(page), FRIED)).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("清單頁:行為", () => {
  test("ACT-01 / ACT-02 選職業和門檻、分享網址", async ({ page, context }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    await chip(page, DRINK).click();
    await chip(page, SEVERANCE).click();
    await expect.poll(() => rowIds(page)).toEqual(["teatime-pearl"]);
    await expect(desktopCount(page)).toHaveText(`符合 1 / 全部 ${TOTAL_BRANDS} 個品牌`);
    expect(paramsOf(page).get("industry")).toBe("drink");
    expect(paramsOf(page).get("tier")).toBe("severance");
    await expect(chip(page, DRINK)).toHaveAttribute("aria-pressed", "true");
    await expect(chip(page, SEVERANCE)).toHaveAttribute("aria-pressed", "true");

    const other = await context.newPage();
    await other.setViewportSize(DESKTOP);
    await gotoList(other, page.url());
    expect(await rowIds(other)).toEqual(["teatime-pearl"]);
    await expect(desktopCount(other)).toHaveText(`符合 1 / 全部 ${TOTAL_BRANDS} 個品牌`);
    await expect(chip(other, DRINK)).toHaveAttribute("aria-pressed", "true");
    await expect(chip(other, SEVERANCE)).toHaveAttribute("aria-pressed", "true");
  });

  test("ACT-03 篩到沒結果再清除", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/?industry=fruit&tier=richDad");
    await expect(page.locator("table")).toHaveCount(0);
    const box = page.locator("[data-empty]");
    await expect(box).toContainText(empty.body);
    await expect(desktopCount(page)).toHaveText(`符合 0 / 全部 ${TOTAL_BRANDS} 個品牌`);
    await box.getByRole("button", { name: empty.action, exact: true }).click();
    await expect.poll(() => rowIds(page)).toHaveLength(TOTAL_BRANDS);
    expect(searchOf(page)).toBe("");
    await expect(page.locator('aside [aria-pressed="true"]')).toHaveCount(0);
  });

  test("ACT-04 四種排序", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    const cases = [
      { label: list.sortFranchiseFeeAsc, ids: BY_FRANCHISE_FEE },
      { label: list.sortStoreCountDesc, ids: BY_STORE_COUNT },
      { label: list.sortFetchedAtDesc, ids: BY_FETCHED_AT },
      { label: list.sortTotalInvestmentAsc, ids: BY_TOTAL_INVESTMENT },
    ];
    for (const { label, ids } of cases) {
      await sortSelect(page).selectOption({ label });
      await expect.poll(() => rowIds(page), label).toEqual(ids);
    }
  });

  test("ACT-05 搜尋珍奶", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    await searchBox(page).fill("珍奶");
    await expect.poll(() => rowIds(page)).toEqual(["teatime-pearl", "pearl-lab"]);
    const names = await page.locator("tbody tr[data-brand-id] button[data-brand-id]").allInnerTexts();
    for (const name of names) expect(name).toContain("珍奶");
    expect(paramsOf(page).get("q")).toBe("珍奶");
    await expect(desktopCount(page)).toHaveText(`符合 2 / 全部 ${TOTAL_BRANDS} 個品牌`);
  });

  test("ACT-06 點一列開面板、Esc 關閉、焦點回到那一列", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    const row = page.locator('tr[data-brand-id="pearl-lab"]');
    await row.locator("td").nth(6).click();
    await expect(dialogOf(page)).toBeVisible();
    await expect(dialogOf(page).getByRole("heading", { name: "珍奶實驗室" })).toBeFocused();
    expect(paramsOf(page).get("brand")).toBe("pearl-lab");
    await expect(row).toHaveAttribute("data-selected", "true");
    await page.keyboard.press("Escape");
    await expect(dialogOf(page)).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
    expect((await focusedNow(page)).brandId).toBe("pearl-lab");
  });

  test("ACT-12 面板開著點另一列的位置:點到遮罩,面板關閉、焦點回到原本那列;再點才換品牌(T-008 AC-10)", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    await page.locator('tbody button[data-brand-id="pearl-lab"]').click();
    await expect(dialogOf(page).getByRole("heading", { name: "珍奶實驗室" })).toBeFocused();
    const other = page.locator('tbody button[data-brand-id="fried-knights"]');
    const box = await other.boundingBox();
    if (!box) throw new Error("那一列不在畫面上");
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(dialogOf(page)).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
    expect((await focusedNow(page)).brandId).toBe("pearl-lab");
    await other.click();
    await expect(dialogOf(page).getByRole("heading", { name: "炸雞騎士團" })).toBeVisible();
    expect(paramsOf(page).get("brand")).toBe("fried-knights");
  });

  test("ACT-13 手機面板外有遮罩,點遮罩關閉(T-008 AC-10)", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/");
    await cards(page).first().click();
    await expect(dialogOf(page)).toBeVisible();
    const backdrop = page.locator("[data-panel-backdrop]");
    await expect(backdrop).toBeVisible();
    // 面板停在底部分頁上方;分頁層級比面板高,面板的陰影不會蓋到分頁
    await dialogOf(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const tabs = page.getByRole("navigation", { name: shell.tabsLabel });
    const tabsBox = await tabs.boundingBox();
    const sheetBox = await dialogOf(page).boundingBox();
    if (!tabsBox || !sheetBox) throw new Error("分頁或面板不在畫面上");
    expect(Math.abs(sheetBox.y + sheetBox.height - tabsBox.y)).toBeLessThanOrEqual(1);
    expect(
      await tabs.evaluate((nav) => {
        const r = nav.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 4);
        return hit !== null && nav.contains(hit);
      }),
    ).toBe(true);
    const zOf = (el: Element) => Number(getComputedStyle(el).zIndex);
    expect(await tabs.evaluate(zOf)).toBeGreaterThan(await dialogOf(page).evaluate(zOf));
    await page.mouse.click(MOBILE.width / 2, 30);
    await expect(dialogOf(page)).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
  });

  test("ACT-07 面板開著按上一頁", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/?industry=drink");
    await page.locator('tr[data-brand-id="pearl-lab"] button[data-brand-id]').click();
    await expect(dialogOf(page)).toBeVisible();
    await page.goBack();
    await expect(dialogOf(page)).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/list/");
    expect(searchOf(page)).toBe("?industry=drink");
    await page.locator('tr[data-brand-id="teatime-pearl"] button[data-brand-id]').click();
    await expect(dialogOf(page)).toBeVisible();
    await closeButton(dialogOf(page)).click();
    await expect(dialogOf(page)).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/list/");
    expect(searchOf(page)).toBe("?industry=drink");
  });

  test("M-ACT-08 手機整條路:篩選 → 看品牌 → 官網", async ({ page, context }) => {
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/");
    await openFiltersButton(page).click();
    const filterDialog = dialogOf(page);
    await expect(filterDialog).toBeVisible();
    const box = await filterDialog.boundingBox();
    expect({ width: box?.width, height: box?.height }).toEqual(MOBILE);
    await chip(filterDialog, DRINK).click();
    const apply = filterDialog.getByRole("button", { name: "看 2 個結果", exact: true });
    await expect(apply).toBeVisible();
    await expect(cards(page)).toHaveCount(TOTAL_BRANDS);
    await apply.click();
    await expect(dialogOf(page)).toHaveCount(0);
    await expect(cards(page)).toHaveCount(2);
    expect(paramsOf(page).get("industry")).toBe("drink");
    await expect(openFiltersButton(page)).toHaveText("篩選 1");

    await cards(page).filter({ hasText: "珍奶實驗室" }).click();
    const sheet = dialogOf(page);
    await expect(sheet).toHaveAttribute("data-snap", "full");
    await expect(sheet.getByRole("heading", { name: "珍奶實驗室" })).toBeVisible();
    const link = sheet.getByRole("link", { name: brandCopy.franchiseLink, exact: true });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeInViewport();
    await context.route("https://pearl-lab.example.com/**", (route) => route.fulfill({ body: "ok" }));
    const [popup] = await Promise.all([context.waitForEvent("page"), link.click()]);
    await popup.waitForLoadState();
    expect(popup.url()).toBe(GOLD_FRANCHISE_URL);
    await popup.close();
    await page.bringToFront();
    await closeButton(sheet).click();
    await expect(dialogOf(page)).toHaveCount(0);
    expect((await focusedNow(page)).brandId).toBe("pearl-lab");
  });

  test("M-ACT-09 手機篩選整頁的清除", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await gotoList(page, "/list/?industry=drink&tier=severance");
    await openFiltersButton(page).click();
    const dialog = dialogOf(page);
    await dialog.getByRole("button", { name: filters.reset, exact: true }).click();
    for (const el of await dialog.locator("[aria-pressed]").all()) await expect(el).toHaveAttribute("aria-pressed", "false");
    const apply = dialog.getByRole("button", { name: `看 ${TOTAL_BRANDS} 個結果`, exact: true });
    await expect(apply).toBeVisible();
    await apply.click();
    await expect(cards(page)).toHaveCount(TOTAL_BRANDS);
    expect(searchOf(page)).toBe("");
  });

  test("ACT-10 只用鍵盤", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    const outline = (f: Focused) => expect(f.outlineWidth).toBeGreaterThanOrEqual(MIN_FOCUS_OUTLINE_PX);
    outline(await tabUntil(page, (f) => f.text === DRINK));
    await page.keyboard.press("Space");
    await expect(chip(page, DRINK)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => rowIds(page)).toHaveLength(2);

    outline(await tabUntil(page, (f) => f.tag === "SELECT"));
    // 原生下拉選單的按鍵由瀏覽器負責;無頭 Chromium 在 Mac 上按方向鍵不會換選項,這裡只確認 Tab 到得了、選了會生效
    await expect(sortSelect(page)).toBeFocused();
    await sortSelect(page).selectOption("franchiseFeeAsc");
    await expect(sortSelect(page)).toHaveValue("franchiseFeeAsc");
    await expect.poll(() => rowIds(page)).toEqual(["pearl-lab", "teatime-pearl"]);

    outline(await tabUntil(page, (f) => f.brandId !== null));
    expect((await focusedNow(page)).brandId).toBe("pearl-lab");
    await page.keyboard.press("Enter");
    await expect(dialogOf(page).getByRole("heading", { name: "珍奶實驗室" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialogOf(page)).toHaveCount(0);
    expect((await focusedNow(page)).brandId).toBe("pearl-lab");

    outline(await tabUntil(page, (f) => f.text === filters.clear, "Shift+Tab"));
    await page.keyboard.press("Enter");
    await expect.poll(() => rowIds(page)).toHaveLength(TOTAL_BRANDS);
  });

  test("ACT-11 篩選 100 毫秒內更新", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    // 打包出來的清單是靜態畫面,頁面接手互動時會換掉整段;先點一下確認已經能操作(網址會變),再點回來,才開始量
    const chip = page.locator("aside").getByRole("button", { name: DRINK, exact: true });
    await chip.click();
    await expect.poll(() => paramsOf(page).get("industry")).toBe("drink");
    await chip.click();
    await expect.poll(() => paramsOf(page).has("industry")).toBe(false);
    // 網址是立刻改的,畫面晚一點才跟上;等計數回到全部才開始量,不然計數本來就是「2」、量不到變化
    await expect(page.locator("aside [data-filter-count]")).toHaveText(`符合 ${TOTAL_BRANDS} / 全部 ${TOTAL_BRANDS} 個品牌`);
    const elapsed = await page.evaluate(
      ({ chipName, expected }) =>
        new Promise<number>((resolve, reject) => {
          // 計數元素可能被整段換掉,每次有變化都重新找,不抓住舊的元素
          const countText = () => document.querySelector("aside [data-filter-count]")?.textContent;
          const button = Array.from(document.querySelectorAll("aside button")).find((b) => b.textContent?.trim() === chipName);
          if (countText() === undefined || !(button instanceof HTMLElement)) {
            reject(new Error("找不到計數或按鈕"));
            return;
          }
          const observer = new MutationObserver(() => {
            if (countText() === expected) {
              observer.disconnect();
              resolve(performance.now() - start);
            }
          });
          observer.observe(document.body, { childList: true, subtree: true, characterData: true });
          const start = performance.now();
          button.click();
        }),
      { chipName: DRINK, expected: `符合 2 / 全部 ${TOTAL_BRANDS} 個品牌` },
    );
    console.log(`ACT-11 篩選更新 ${elapsed.toFixed(1)} 毫秒`);
    expect(elapsed).toBeLessThan(FILTER_UPDATE_LIMIT_MS);
  });
});

test.describe("清單頁:異常與邊界", () => {
  test("ERR-01 網址參數亂填", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const errors = collectErrors(page);
    await gotoList(page, "/list/?industry=abc&tier=xyz");
    expect(await rowIds(page)).toHaveLength(TOTAL_BRANDS);
    await expect(page.locator('aside [aria-pressed="true"]')).toHaveCount(0);
    await gotoList(page, "/list/?industry=drink,abc,drink&tier=,");
    await expect(page.locator('aside [aria-pressed="true"]')).toHaveCount(1);
    await expect(chip(page, DRINK)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => rowIds(page)).toHaveLength(2);
    expect(errors).toHaveLength(0);
  });

  test("ERR-02 搜尋字前後空白、超過 30 字", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    await searchBox(page).fill("  珍奶  ");
    await expect.poll(() => rowIds(page)).toHaveLength(2);
    expect(paramsOf(page).get("q")).toBe("珍奶");
    await gotoList(page, `/list/?q=${"珍".repeat(31)}`);
    expect((await searchBox(page).inputValue()).length).toBe(30);
    expect(await rowIds(page)).toHaveLength(0);
    await expect(page.locator("[data-empty]")).toContainText(empty.body);
    expect(await searchBox(page).getAttribute("maxlength")).toBe("30");
  });

  test("ERR-03 brand 指到不存在的品牌", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const errors = collectErrors(page);
    for (const url of ["/list/?brand=不存在", "/list/?brand="]) {
      await gotoList(page, url);
      await expect(page.locator("tbody tr[data-brand-id]").first()).toBeVisible();
      await expect(dialogOf(page)).toHaveCount(0);
    }
    expect(errors).toHaveLength(0);
    await gotoList(page, "/list/?brand=pearl-lab");
    await expect(dialogOf(page)).toBeVisible();
    await closeButton(dialogOf(page)).click();
    await expect(dialogOf(page)).toHaveCount(0);
    expect(paramsOf(page).has("brand")).toBe(false);
    expect(new URL(page.url()).pathname).toBe("/list/");
  });
});

test.describe("清單頁:迴歸", () => {
  test("REG-04 清單頁不載地圖程式", async ({ page }) => {
    const urls: string[] = [];
    page.on("request", (r) => urls.push(r.url()));
    await page.setViewportSize(DESKTOP);
    await gotoList(page, "/list/");
    await page.waitForLoadState("networkidle");
    expect(urls.filter((u) => u.includes("leaflet") || u.includes("tile.openstreetmap.org"))).toEqual([]);
  });
});
