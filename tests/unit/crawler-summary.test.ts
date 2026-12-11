import { describe, expect, test } from "vitest";
import { buildSummary, formatSummary } from "../../crawler/summary";
import type { BrandOutcome } from "../../crawler/types";
import type { Brand, BrandsFile } from "../../lib/brands/types";
import { makeBrand } from "./brand-builder";

const OLD = "2026-12-01T00:00:00Z";
const NEW = "2026-12-10T08:00:00.000Z";

const file = (brands: Brand[]): BrandsFile => ({ schemaVersion: 1, generatedAt: OLD, brands });
const brand = (id: string, overrides: Partial<Brand> = {}, fetchedAt = OLD) =>
  makeBrand({ id, source: { url: `https://${id}.example.com`, fetchedAt }, ...overrides });
const withContacts = (formUrl: string | null) => ({ phone: null, line: null, email: null, formUrl });

const EXTRA = {
  written: true,
  geocode: { queried: 2, cached: 5 },
  warnings: [] as string[],
};

describe("UI-01 摘要(自動)", () => {
  const EVIL = "https://evil.example.com/form";
  const previous = file([
    brand("a", { contacts: withContacts("https://a.example.com/form-old") }),
    brand("b"),
    brand("c"),
  ]);
  const aNew = brand("a", { contacts: withContacts("https://a.example.com/form-new") }, NEW);
  const cNew = brand("c", { contacts: withContacts(null) }, NEW);
  const dNew = brand("d", {}, NEW);
  const bStale = brand("b", { freshness: { status: "stale", since: NEW, reason: "PARSE_FAILED" } });
  const next = file([aNew, bStale, cNew, dNew]);
  const outcomes: BrandOutcome[] = [
    { id: "a", status: "done", brand: aNew, droppedLinks: [] },
    { id: "b", status: "failed", code: "PARSE_FAILED", message: "x", droppedLinks: [] },
    { id: "c", status: "done", brand: cNew, droppedLinks: [EVIL] },
    { id: "d", status: "done", brand: dNew, droppedLinks: [] },
  ];
  const text = formatSummary(buildSummary({ previous, next, outcomes }), EXTRA);

  test("5 段標題都有,順序固定", () => {
    const titles = ["各品牌結果", "過時的品牌", "有變化的品牌", "新出現或改變的網址", "被丟掉的連結"];
    const positions = titles.map((t) => text.indexOf(t));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((x, y) => x - y)).toEqual(positions);
  });

  test("a 列在有變化和網址改變;b 列 PARSE_FAILED 和過時", () => {
    const changed = text.slice(text.indexOf("有變化的品牌"), text.indexOf("新出現或改變的網址"));
    expect(changed.split("\n").map((l) => l.trim())).toContain("a");
    const urls = text.slice(text.indexOf("新出現或改變的網址"), text.indexOf("被丟掉的連結"));
    expect(urls).toContain("https://a.example.com/form-new");
    expect(text).toContain("PARSE_FAILED");
    const staleSection = text.slice(text.indexOf("過時的品牌"), text.indexOf("有變化的品牌"));
    expect(staleSection).toContain("b PARSE_FAILED");
  });

  test("c 的被丟掉連結列出完整網址;d 列在新出現的網址", () => {
    const dropped = text.slice(text.indexOf("被丟掉的連結"));
    expect(dropped).toContain(EVIL);
    expect(text).toContain("d franchiseUrl https://d.example.com");
  });

  test("倒數第二行是轉座標筆數,最後一行是已寫入", () => {
    const lines = text.split("\n").filter((l) => l !== "");
    expect(lines.at(-2)).toBe("轉座標:查 2 筆、快取 5 筆");
    expect(lines.at(-1)).toBe("已寫入 data/brands.json");
  });

  test("沒寫檔:最後一行是「失敗:沒有寫檔」加原因;上次檔讀不到的提醒會出現", () => {
    const failedText = formatSummary(buildSummary({ previous, next, outcomes }), {
      ...EXTRA,
      written: false,
      reason: "brands[0](id: a).franchiseUrl:只收 https 網址",
      warnings: ["上次的資料檔讀不到,當成第一次跑"],
    });
    const last = failedText.split("\n").filter((l) => l !== "").at(-1);
    expect(last).toContain("失敗:沒有寫檔");
    expect(last).toContain("brands[0](id: a).franchiseUrl");
    expect(failedText).toContain("上次的資料檔讀不到,當成第一次跑");
  });
});

describe("UNIT-10 摘要比對", () => {
  test("只有 source.fetchedAt 不同不算有變化", () => {
    const previous = file([brand("a")]);
    const next = file([brand("a", {}, NEW)]);
    const summary = buildSummary({
      previous,
      next,
      outcomes: [{ id: "a", status: "done", brand: next.brands[0], droppedLinks: [] }],
    });
    expect(summary.changed).toEqual([]);
    expect(summary.newUrls).toEqual([]);
  });

  test("franchiseUrl 改了:列在網址改變,也算有變化", () => {
    const previous = file([brand("a")]);
    const changedA = brand("a", { franchiseUrl: "https://a.example.com/new-join" }, NEW);
    const summary = buildSummary({
      previous,
      next: file([changedA]),
      outcomes: [{ id: "a", status: "done", brand: changedA, droppedLinks: [] }],
    });
    expect(summary.changed).toEqual(["a"]);
    expect(formatSummary(summary, EXTRA)).toContain("a franchiseUrl https://a.example.com/new-join");
  });
});
