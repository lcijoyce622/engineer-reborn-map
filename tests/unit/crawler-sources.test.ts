import { expect, test } from "vitest";
import { brandSourcesSchema } from "../../crawler/sourceSchema";
import { BRAND_SOURCES } from "../../crawler/sources";
import { INDUSTRY_IDS } from "../../lib/brands/constants";

const valid = {
  id: "test-brand",
  name: "測試品牌",
  industry: "drink",
  franchiseUrl: "https://example.com/franchise",
  taxId: null,
  hqOverride: null,
  adapter: () => ({ status: "error", error: { code: "PARSE_FAILED", message: "" } }),
};

/** 驗證一份名單,失敗時回傳每個問題的路徑和訊息 */
function parse(list: unknown) {
  const result = brandSourcesSchema.safeParse(list);
  const issues = result.success ? [] : result.error.issues.map((i) => `${i.path.join(".")}:${i.message}`);
  return { success: result.success, issues };
}

test("ACT-01 名單通過品牌名單格式驗證,筆數 1～200", () => {
  const { success, issues } = parse(BRAND_SOURCES);
  expect(issues).toEqual([]);
  expect(success).toBe(true);
  expect(BRAND_SOURCES.length).toBeGreaterThanOrEqual(1);
  expect(BRAND_SOURCES.length).toBeLessThanOrEqual(200);
});

test("ACT-02、EXP-02 名單水果以外每個產業至少 1 個、每個產業最多 80 個", () => {
  for (const industry of INDUSTRY_IDS) {
    const count = BRAND_SOURCES.filter((brand) => brand.industry === industry).length;
    if (industry !== "fruit") expect(count, `產業 ${industry}`).toBeGreaterThanOrEqual(1);
    expect(count, `產業 ${industry}`).toBeLessThanOrEqual(80);
  }
});

test("ERR-01 加盟頁網址不是 https 會被擋", () => {
  for (const franchiseUrl of ["http://example.com/franchise", "javascript:alert(1)"]) {
    const { success, issues } = parse([{ ...valid, franchiseUrl }]);
    expect(success).toBe(false);
    expect(issues.some((i) => i.includes("franchiseUrl"))).toBe(true);
  }
});

test("ERR-02 統一編號格式錯會被擋,null 和 8 碼數字可以過", () => {
  for (const taxId of ["1234567", "1234567a"]) {
    const { success, issues } = parse([{ ...valid, taxId }]);
    expect(success).toBe(false);
    expect(issues.some((i) => i.includes("taxId"))).toBe(true);
  }
  for (const taxId of [null, "12345678"]) {
    expect(parse([{ ...valid, taxId }]).success).toBe(true);
  }
});

test("ERR-04 品牌 id 重複、加盟頁網址重複會被擋", () => {
  const sameId = parse([valid, { ...valid, franchiseUrl: "https://example.com/other" }]);
  expect(sameId.success).toBe(false);
  expect(sameId.issues.some((i) => i.includes("重複"))).toBe(true);

  const sameUrl = parse([valid, { ...valid, id: "other-brand" }]);
  expect(sameUrl.success).toBe(false);
  expect(sameUrl.issues.some((i) => i.includes("重複"))).toBe(true);
});

test("ERR-05 不認得的欄位和不認得的產業會被擋", () => {
  expect(parse([{ ...valid, foo: 1 }]).success).toBe(false);
  expect(parse([{ ...valid, industry: "pizza" }]).success).toBe(false);
});

test("UNIT-06 解析規則不是函式會被擋;名單每筆都有解析規則", () => {
  const { success, issues } = parse([{ ...valid, adapter: "x" }]);
  expect(success).toBe(false);
  expect(issues.some((i) => i.includes("adapter"))).toBe(true);
  for (const brand of BRAND_SOURCES) {
    expect(typeof brand.adapter, `品牌 ${brand.id}`).toBe("function");
  }
});

const feeAdapter = () => ({ status: "ok", value: { fees: {}, feeNoteText: null } });

test("ERR-20 費用頁要跟加盟頁同一個網站;標記只收 imageOnly、notMentioned", () => {
  const sameSite = { ...valid, feePages: [{ url: "https://www.example.com/fees", adapter: feeAdapter }] };
  expect(parse([sameSite]).success).toBe(true);
  const otherSite = { ...valid, feePages: [{ url: "https://yesally.com.tw/list_in.php?ID=1", adapter: feeAdapter }] };
  const { success, issues } = parse([otherSite]);
  expect(success).toBe(false);
  expect(issues.join("\n")).toContain("feePages");
  expect(parse([{ ...valid, feePages: [{ url: "http://example.com/fees", adapter: feeAdapter }] }]).success).toBe(false);
  expect(parse([{ ...valid, feeHint: "imageOnly" }]).success).toBe(true);
  expect(parse([{ ...valid, feeHint: "listed" }]).success).toBe(false);
});

test("UNIT-06 沒寫費用頁和標記時,預設是沒有費用頁、沒標記", () => {
  const result = brandSourcesSchema.safeParse([valid]);
  expect(result.success && result.data[0].feePages).toEqual([]);
  expect(result.success && result.data[0].feeHint).toBeNull();
});
