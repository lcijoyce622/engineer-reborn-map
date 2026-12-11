/** T-006 擴充二:詳細面板的費用來源和費用說明(plan T-006 UI-03、UI-04;AC-15、AC-17)。用範例資料 data/fixtures/brands.sample.json。 */
import { expect, test, type Page } from "@playwright/test";
import brandsFile from "../../data/fixtures/brands.sample.json";
import { theme } from "../../theme";

const copy = theme.copy.brand;
const DESKTOP = { width: 1280, height: 800 };

const brandOf = (id: string) => {
  const brand = brandsFile.brands.find((b) => b.id === id);
  if (!brand) throw new Error(`範例資料沒有 ${id}`);
  return brand;
};

async function openBrand(page: Page, id: string) {
  await page.setViewportSize(DESKTOP);
  await page.goto(`/list/?brand=${id}`);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

test("UI-03 有金額的費用列都有來源連結,開新分頁到原頁", async ({ page }) => {
  const brand = brandOf("pearl-lab");
  const dialog = await openBrand(page, brand.id);
  const fees = Object.entries(brand.fees);
  expect(fees.length).toBeGreaterThan(0);
  for (const [key, money] of fees) {
    const link = dialog.locator(`[data-field="${key}"] a[data-fee-source]`);
    await expect(link).toHaveText(copy.feeSource.replace("{name}", money.source.name));
    await expect(link).toHaveAttribute("href", money.source.url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
  // 沒有這個費用項目的列不放來源連結
  await expect(dialog.locator('[data-field="royalty"] a[data-fee-source]')).toHaveCount(0);
  // 有金額的品牌不顯示費用說明
  await expect(dialog.locator("[data-fee-note]")).toHaveCount(0);
});

test("UI-04 沒有金額時顯示費用說明(三種)和看原頁連結", async ({ page }) => {
  const cases = [
    { id: "donshan-duck", text: copy.feeNoteContact.replace("{text}", "加盟費用請洽總部加盟專線") },
    { id: "sample-image", text: copy.feeNoteImageOnly },
    { id: "sample-noodles", text: copy.feeNoteNotMentioned },
  ];
  for (const { id, text } of cases) {
    const brand = brandOf(id);
    const dialog = await openBrand(page, id);
    const note = dialog.locator("[data-fee-note]");
    await expect(note).toHaveAttribute("data-fee-note", brand.feeNote.status);
    await expect(note.locator("[data-fee-note-text]")).toHaveText(text);
    const link = note.locator("a");
    await expect(link).toHaveText(copy.feeNoteLink);
    await expect(link).toHaveAttribute("href", brand.feeNote.url);
    await expect(link).toHaveAttribute("target", "_blank");
  }
});
