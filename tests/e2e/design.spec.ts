import { expect, test, type Locator, type Page } from "@playwright/test";
import { CONTRAST_PAIRS, TOKEN_COUNT } from "../../app/design/_components/tokens";
import { INDUSTRY_IDS, MONEY_TIER_IDS, theme } from "../../theme";
import { AA_LARGE, AA_NORMAL, MIN_FOCUS_OUTLINE_PX, MIN_TOUCH_PX, MOBILE, contrastRatio } from "./a11y";
import { stubTiles } from "./tiles";

const DESIGN_URL = "/design/";
const KB = 1024;

const STATES = ["normal", "hover", "active", "disabled", "selected"] as const;

/** 用來比「看起來一不一樣」的計算後樣式 */
async function lookOf(locator: Locator): Promise<string> {
  return locator.evaluate((el) => {
    const s = getComputedStyle(el);
    return [s.backgroundImage, s.backgroundColor, s.boxShadow, s.filter].join("|");
  });
}

function sampleControl(page: Page, component: string, state: string): Locator {
  return page.locator(`[data-sample-component="${component}"] [data-sample-state="${state}"] button`).first();
}

async function activeIs(locator: Locator): Promise<boolean> {
  return locator.evaluate((el) => el === document.activeElement);
}

// 首頁是地圖頁:圖磚一律攔截,不打外網
test.beforeEach(async ({ page }) => {
  await stubTiles(page);
});

test.describe("設計範例頁", () => {
  test("UI-01 列出全部 token", async ({ page }) => {
    await page.goto(DESIGN_URL);
    for (const title of ["顏色", "字", "間距", "圓角", "陰影", "動態"]) {
      await expect(page.getByRole("heading", { level: 2, name: title, exact: true })).toBeVisible();
    }
    const samples = page.locator("[data-token]");
    await expect(samples).toHaveCount(TOKEN_COUNT);
    const rows = await samples.evaluateAll((els) =>
      els.map((el) => ({
        name: el.getAttribute("data-token"),
        label: el.querySelector("code")?.textContent,
      })),
    );
    for (const row of rows) expect(row.label).toBe(row.name);

    const colorSwatches = page.locator("#colors [data-token] > div");
    const backgrounds = await colorSwatches.evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
    expect(backgrounds.length).toBeGreaterThan(0);
    for (const bg of backgrounds) expect(bg).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("UI-02 每個元件五種狀態並排,而且看得出差別", async ({ page }) => {
    await page.goto(DESIGN_URL);
    for (const component of ["Button-primary", "Button-gold", "Button-secondary", "Button-ghost", "FilterChip", "Card"]) {
      for (const state of STATES) {
        await expect(sampleControl(page, component, state), `${component} ${state}`).toHaveCount(1);
      }
      const normal = await lookOf(sampleControl(page, component, "normal"));
      for (const state of ["hover", "active", "selected"]) {
        expect(await lookOf(sampleControl(page, component, state)), `${component} ${state}`).not.toBe(normal);
      }
      await expect(sampleControl(page, component, "disabled")).toBeDisabled();
    }
    await expect(page.locator('[data-sample-component="Tag"] span.rounded-pill')).not.toHaveCount(0);
  });

  test("UI-03 手機寬度不破版、按鈕至少 44px", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto(DESIGN_URL);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const heights = await page.locator("button").evaluateAll((els) =>
      els.map((el) => ({ text: el.textContent ?? el.getAttribute("aria-label"), h: el.getBoundingClientRect().height })),
    );
    for (const { text, h } of heights) expect(h, `${text}`).toBeGreaterThanOrEqual(MIN_TOUCH_PX);
  });

  test("UI-04 平板、桌機不破版", async ({ page }) => {
    for (const size of [
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(size);
      await page.goto(DESIGN_URL);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${size.width}px`).toBeLessThanOrEqual(0);
    }
  });

  test("UI-05 文字和背景對比符合 AA", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const rows = page.locator("[data-contrast-row]");
    await expect(rows).toHaveCount(CONTRAST_PAIRS.length);
    const styles = await rows.evaluateAll((els) =>
      els.map((el) => {
        const s = getComputedStyle(el);
        return {
          label: el.querySelector("span")?.textContent,
          large: el.getAttribute("data-large") === "true",
          color: s.color,
          background: s.backgroundColor,
        };
      }),
    );
    const results = styles.map((row) => ({ ...row, ratio: contrastRatio(row.color, row.background) }));
    for (const row of results) {
      expect(row.background, `${row.label}`).not.toBe("rgba(0, 0, 0, 0)");
      expect(row.ratio, `${row.label} ${row.ratio.toFixed(2)}`).toBeGreaterThanOrEqual(row.large ? AA_LARGE : AA_NORMAL);
    }
  });

  test("UI-06 素材放在主題資料夾、尺寸和大小合規格", async ({ page, request }) => {
    const { jobs, tiers, ui, hero, logo } = theme.assets;
    const specs: { src: string; w: number; h: number; maxKb: number }[] = [
      ...INDUSTRY_IDS.map((id) => ({ src: jobs[id].icon, w: 128, h: 128, maxKb: 15 })),
      ...MONEY_TIER_IDS.map((id) => ({ src: tiers[id].icon, w: 128, h: 128, maxKb: 10 })),
      ...Object.values(ui).map((src) => ({ src, w: 128, h: 128, maxKb: 10 })),
      { src: logo, w: 128, h: 128, maxKb: 15 },
      { src: hero, w: 480, h: 720, maxKb: 80 },
    ];
    for (const spec of specs) {
      const res = await request.get(spec.src);
      expect(res.status(), spec.src).toBe(200);
      expect(res.headers()["content-type"], spec.src).toBe("image/webp");
      expect((await res.body()).length, spec.src).toBeLessThanOrEqual(spec.maxKb * KB);
    }

    await page.goto(DESIGN_URL);
    await page.locator("#icons").scrollIntoViewIfNeeded();
    const images = page.locator("#icons img");
    await expect(images.first()).toBeVisible();
    for (const img of await images.all()) await img.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => Array.from(document.querySelectorAll<HTMLImageElement>("#icons img")).every((i) => i.complete));
    const natural = await images.evaluateAll((els) =>
      (els as HTMLImageElement[]).map((i) => ({ src: new URL(i.src).pathname, w: i.naturalWidth, h: i.naturalHeight })),
    );
    for (const n of natural) {
      const spec = specs.find((s) => s.src === n.src);
      expect(spec, n.src).toBeDefined();
      expect([n.w, n.h], n.src).toEqual([spec?.w, spec?.h]);
    }
  });

  test("STATE-01 停用的按鈕長得不一樣,而且點不到", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const normal = sampleControl(page, "Button-primary", "normal");
    const disabled = sampleControl(page, "Button-primary", "disabled");
    const look = (l: Locator) => l.evaluate((el) => `${getComputedStyle(el).opacity}|${getComputedStyle(el).filter}`);
    expect(await look(disabled)).not.toBe(await look(normal));

    const live = page.getByRole("button", { name: "停用的按鈕" });
    await expect(live).toBeDisabled();
    await live.click({ force: true });
    await expect(page.locator('[data-click-count="disabled-button"]')).toHaveText("點了 0 次");
  });

  test("STATE-02 篩選按鈕選取和沒選", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const chip = page.locator('[data-sample-live="FilterChip"]');
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    const before = await lookOf(chip);
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(await lookOf(chip)).not.toBe(before);
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  });

  test("STATE-03 卡片的選取狀態", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const card = page.locator('[data-sample-live="Card"]');
    await expect(card).toHaveAttribute("aria-pressed", "false");
    const before = await card.evaluate((el) => getComputedStyle(el).boxShadow);
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await page.mouse.move(0, 0);
    expect(await card.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe(before);
  });

  test("ACT-01 只用鍵盤走過元件區,每個都看得到焦點框", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const section = page.locator("#components");
    const expected = await section.locator("button:not(:disabled)").count();
    await page.locator("#components-title").evaluate((el) => {
      el.setAttribute("tabindex", "-1");
      (el as HTMLElement).focus();
    });
    const seen = new Set<number>();
    for (let i = 0; i < expected + 5; i += 1) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        const inside = !!el && !!document.querySelector("#components")?.contains(el);
        const buttons = Array.from(document.querySelectorAll("#components button:not(:disabled)"));
        const s = el ? getComputedStyle(el) : null;
        return { inside, index: el ? buttons.indexOf(el) : -1, style: s?.outlineStyle, width: s ? parseFloat(s.outlineWidth) : 0 };
      });
      if (!info.inside) break;
      seen.add(info.index);
      expect(info.style).not.toBe("none");
      expect(info.width).toBeGreaterThanOrEqual(MIN_FOCUS_OUTLINE_PX);
    }
    expect(seen.size).toBe(expected);
  });

  test("ACT-02 側邊面板:焦點、Esc、焦點回去", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const opener = page.getByRole("button", { name: "打開側邊面板" });
    await opener.focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("dialog", { name: "側邊面板範例" });
    await expect(panel).toBeVisible();
    expect(await activeIs(panel.getByRole("heading", { name: "側邊面板範例" }))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    expect(await activeIs(opener)).toBe(true);
  });

  test("ACT-03 手機底部面板:展開收起、Esc", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto(DESIGN_URL);
    const opener = page.getByRole("button", { name: "打開底部面板" });
    await opener.click();
    const sheet = page.getByRole("dialog", { name: "底部面板範例" });
    await expect(sheet).toHaveAttribute("data-snap", "peek");
    await sheet.getByRole("button", { name: "展開" }).click();
    await expect(sheet).toHaveAttribute("data-snap", "full");
    await sheet.getByRole("button", { name: "收起" }).click();
    await expect(sheet).toHaveAttribute("data-snap", "peek");
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    expect(await activeIs(opener)).toBe(true);
  });

  test("ACT-04 系統提示框:焦點困在框內、Esc", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const opener = page.getByRole("button", { name: "打開系統提示" });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: theme.copy.intro.title });
    await expect(dialog).toBeVisible();
    expect(await activeIs(dialog.getByRole("button", { name: theme.copy.intro.accept }).first())).toBe(true);
    for (let i = 0; i < 3; i += 1) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    expect(await activeIs(opener)).toBe(true);
  });

  test("UI-10 範例頁的系統提示內文帶數字", async ({ page }) => {
    await page.goto(DESIGN_URL);
    await page.getByRole("button", { name: "打開系統提示" }).click();
    const dialog = page.getByRole("dialog", { name: theme.copy.intro.title });
    await expect(dialog).toBeVisible();
    const body = `偵測到可轉生的職業 ${INDUSTRY_IDS.length} 種。是否接受轉生?`;
    await expect(dialog.getByText(body, { exact: true })).toHaveText(body);
    await expect(dialog.getByText("{count}")).toHaveCount(0);
  });

  test("ACT-05 篩選按鈕用空白鍵和 Enter 切換", async ({ page }) => {
    await page.goto(DESIGN_URL);
    const chip = page.locator('[data-sample-live="FilterChip"]');
    await chip.focus();
    await page.keyboard.press("Space");
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Enter");
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  });

  test("ERR-01 職業圖示載不到時顯示職業名稱", async ({ page }) => {
    await page.route("**/theme/default/jobs/*.webp", (route) => route.abort());
    await page.goto(DESIGN_URL);
    const icons = page.locator("#icons");
    await icons.scrollIntoViewIfNeeded();
    for (const id of INDUSTRY_IDS) await icons.locator(`[data-icon-job="${id}"]`).scrollIntoViewIfNeeded();
    await expect(icons.locator('img[src*="/theme/default/jobs/"]')).toHaveCount(0);
    for (const id of INDUSTRY_IDS) {
      await expect(icons.locator(`[data-icon-job="${id}"]`).getByText(theme.assets.jobs[id].label).first()).toBeVisible();
    }
  });

  test("ERR-02 開了減少動態不位移、內容照樣看得到", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(DESIGN_URL);

    await page.getByRole("button", { name: "打開側邊面板" }).click();
    const panel = page.getByRole("dialog", { name: "側邊面板範例" });
    expect(await panel.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "打開系統提示" }).click();
    const dialog = page.getByRole("dialog", { name: theme.copy.intro.title });
    expect(await dialog.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await expect(dialog).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");

    const sample = page.locator("[data-motion-sample]").first();
    await page.locator("#motion").getByRole("button", { name: "重播" }).first().click();
    expect(await sample.evaluate((el) => getComputedStyle(el).animationName)).not.toBe("rise-in");
    expect(await sample.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  });

  test("ERR-03 範例頁沒有主控台錯誤", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(DESIGN_URL);
    for (const name of ["打開側邊面板", "打開底部面板", "打開系統提示"]) {
      await page.getByRole("button", { name }).click();
      await page.keyboard.press("Escape");
    }
    await page.locator("#icons").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
});

test("REG-02 首頁吃到全域字型和底色", async ({ page }) => {
  await page.goto("/");
  const body = page.locator("body");
  await expect(body).toHaveCSS("background-color", "rgb(251, 247, 238)");
  expect(await body.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^-apple-system/);
});
