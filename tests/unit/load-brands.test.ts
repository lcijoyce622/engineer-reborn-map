import { afterEach, expect, test, vi } from "vitest";
import { BRANDS_SCHEMA_VERSION } from "../../lib/brands/constants";
import { loadBrands } from "../../lib/data/loadBrands";

afterEach(() => vi.unstubAllEnvs());

test("ACT-10 讀範例檔", () => {
  vi.stubEnv("BRANDS_FILE", "data/fixtures/brands.sample.json");
  const file = loadBrands();
  expect(file.schemaVersion).toBe(BRANDS_SCHEMA_VERSION);
  expect(file.brands.length).toBe(20);
});

test("ACT-11 沒設 BRANDS_FILE 讀正式檔(爬蟲產生的,至少 1 個品牌)", () => {
  vi.stubEnv("BRANDS_FILE", "");
  expect(loadBrands().brands.length).toBeGreaterThan(0);
});

test("ERR-13 資料檔不存在", () => {
  vi.stubEnv("BRANDS_FILE", "data/fixtures/missing.json");
  expect(() => loadBrands()).toThrow(/找不到品牌資料檔.*missing\.json/);
});

test("ERR-14 資料檔不是 JSON", () => {
  vi.stubEnv("BRANDS_FILE", "tests/fixtures/brands/not-json.json");
  expect(() => loadBrands()).toThrow(/不是合法的 JSON.*not-json\.json/);
});

test("ERR-15 資料檔格式不對", () => {
  vi.stubEnv("BRANDS_FILE", "tests/fixtures/brands/invalid-url.json");
  expect(() => loadBrands()).toThrow(/品牌資料檔格式不對[\s\S]*invalid-url\.json[\s\S]*bad-link[\s\S]*franchiseUrl/);
});
