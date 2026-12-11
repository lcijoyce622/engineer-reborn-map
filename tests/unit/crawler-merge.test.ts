import { describe, expect, test } from "vitest";
import { BRANDS_SCHEMA_VERSION } from "../../lib/brands/constants";
import { mergeWithPrevious } from "../../crawler/merge";
import type { BrandOutcome } from "../../crawler/types";
import type { Brand, BrandsFile, CrawlErrorCode } from "../../lib/brands/types";
import { makeBrand } from "./brand-builder";

const NOW = new Date("2026-12-10T08:00:00.000Z");
const NOW_ISO = NOW.toISOString();
const OLD = "2026-12-01T00:00:00Z";

const file = (brands: Brand[]): BrandsFile => ({ schemaVersion: BRANDS_SCHEMA_VERSION, generatedAt: OLD, brands });
const old = (id: string, overrides: Partial<Brand> = {}) =>
  makeBrand({ id, source: { url: `https://${id}.example.com`, fetchedAt: OLD }, ...overrides });
const fresh = (id: string) => makeBrand({ id, source: { url: `https://${id}.example.com`, fetchedAt: NOW_ISO } });
const done = (id: string): BrandOutcome => ({ id, status: "done", brand: fresh(id), droppedLinks: [], feePageFailures: [], feeNoteUnconfirmed: false });
const failed = (id: string, code: CrawlErrorCode): BrandOutcome => ({
  id,
  status: "failed",
  code,
  message: code,
  droppedLinks: [],
});
const sources = (...ids: string[]) => ids.map((id) => ({ id }));
const find = (result: BrandsFile, id: string) => result.brands.find((b) => b.id === id);

describe("STATE-01 單一品牌解析失敗 → 保留上次、標過時,其他照常", () => {
  test("b 保留上次資料並標 stale;a、c 是這次資料、fresh", () => {
    const previous = file([old("a"), old("b"), old("c")]);
    const result = mergeWithPrevious({
      sources: sources("a", "b", "c"),
      previous,
      outcomes: [done("a"), failed("b", "PARSE_FAILED"), done("c")],
      only: null,
      now: () => NOW,
    });
    expect(find(result, "b")).toEqual({
      ...previous.brands[1],
      freshness: { status: "stale", since: NOW_ISO, reason: "PARSE_FAILED" },
    });
    for (const id of ["a", "c"]) {
      expect(find(result, id)?.source.fetchedAt).toBe(NOW_ISO);
      expect(find(result, id)?.freshness).toEqual({ status: "fresh" });
    }
  });
});

describe("STATE-02 全部品牌都失敗 → 每個都保留、資料檔不變空", () => {
  test("3 個品牌全部 stale、HTTP_FAILED", () => {
    const previous = file([old("a"), old("b"), old("c")]);
    const result = mergeWithPrevious({
      sources: sources("a", "b", "c"),
      previous,
      outcomes: ["a", "b", "c"].map((id) => failed(id, "HTTP_FAILED")),
      only: null,
      now: () => NOW,
    });
    expect(result.brands.length).toBe(3);
    for (const brand of result.brands) {
      expect(brand.freshness.status).toBe("stale");
      expect(brand.freshness).toMatchObject({ reason: "HTTP_FAILED" });
    }
  });
});

describe("STATE-03 抓得到但解析全空 → 當失敗", () => {
  test("a 保留上次資料、stale、PARSE_FAILED", () => {
    const previous = file([old("a")]);
    const result = mergeWithPrevious({
      sources: sources("a"),
      previous,
      outcomes: [failed("a", "PARSE_FAILED")],
      only: null,
      now: () => NOW,
    });
    expect(result.brands[0]).toEqual({
      ...previous.brands[0],
      freshness: { status: "stale", since: NOW_ISO, reason: "PARSE_FAILED" },
    });
  });
});

describe("STATE-04 已經過時的品牌再失敗 since 不變;再成功回到 fresh", () => {
  const staleA = old("a", { freshness: { status: "stale", since: "2026-12-01T00:00:00Z", reason: "TIMEOUT" } });

  test("再失敗:since 不變、reason 換成這次的代碼", () => {
    const result = mergeWithPrevious({
      sources: sources("a"),
      previous: file([staleA]),
      outcomes: [failed("a", "HTTP_FAILED")],
      only: null,
      now: () => NOW,
    });
    const freshness = result.brands[0].freshness;
    expect(freshness.status === "stale" && freshness.since).toBe("2026-12-01T00:00:00Z");
    expect(freshness).toEqual({ status: "stale", since: "2026-12-01T00:00:00Z", reason: "HTTP_FAILED" });
  });

  test("下一次成功:回到 fresh", () => {
    const result = mergeWithPrevious({
      sources: sources("a"),
      previous: file([staleA]),
      outcomes: [done("a")],
      only: null,
      now: () => NOW,
    });
    expect(result.brands[0].freshness).toEqual({ status: "fresh" });
  });
});

describe("STATE-05 從名單拿掉的品牌,資料檔也拿掉", () => {
  test("上次有 a、b、c,名單只剩 a、c → [a, c]", () => {
    const result = mergeWithPrevious({
      sources: sources("a", "c"),
      previous: file([old("a"), old("b"), old("c")]),
      outcomes: [done("a"), done("c")],
      only: null,
      now: () => NOW,
    });
    expect(result.brands.map((b) => b.id)).toEqual(["a", "c"]);
  });
});

describe("UNIT-09 合併規則", () => {
  test("--only:名單上其他品牌原樣(含 freshness),輸出照名單順序", () => {
    const staleA = old("a", { freshness: { status: "stale", since: "2026-12-01T00:00:00Z", reason: "TIMEOUT" } });
    const previous = file([old("c"), staleA, old("b")]);
    const result = mergeWithPrevious({
      sources: sources("a", "b", "c"),
      previous,
      outcomes: [done("b")],
      only: "b",
      now: () => NOW,
    });
    expect(result.brands.map((b) => b.id)).toEqual(["a", "b", "c"]);
    expect(find(result, "a")).toEqual(staleA);
    expect(find(result, "c")).toEqual(previous.brands[0]);
    expect(find(result, "b")?.source.fetchedAt).toBe(NOW_ISO);
  });

  test("失敗而上次沒有 → 不放;這次沒跑而上次沒有 → 也不放", () => {
    const result = mergeWithPrevious({
      sources: sources("a", "b", "c"),
      previous: file([old("c")]),
      outcomes: [failed("a", "GEOCODE_FAILED")],
      only: "a",
      now: () => NOW,
    });
    expect(result.brands.map((b) => b.id)).toEqual(["c"]);
  });

  test("schemaVersion 和 generatedAt", () => {
    const result = mergeWithPrevious({ sources: [], previous: file([]), outcomes: [], only: null, now: () => NOW });
    expect(result).toEqual({ schemaVersion: BRANDS_SCHEMA_VERSION, generatedAt: NOW_ISO, brands: [] });
  });
});
