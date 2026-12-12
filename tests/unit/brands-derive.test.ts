import { expect, test } from "vitest";
import { countIndustries, matchesFilter, moneyTierOf, sortBrands } from "../../lib/brands/derive";
import { parseBrandsFile } from "../../lib/brands/schema";
import type { BrandFilter, BrandSort } from "../../lib/brands/types";
import sample from "../../data/fixtures/brands.sample.json";
import { TEST_FEE_SOURCE, makeBrand } from "./brand-builder";

const total = (min: number | null) => ({
  totalInvestment: { raw: "x", min, max: null, period: "once" as const, source: TEST_FEE_SOURCE },
});
const fee = (min: number | null) => ({
  franchiseFee: { raw: "x", min, max: null, period: "once" as const, source: TEST_FEE_SOURCE },
});

test("ACT-01 資金門檻邊界", () => {
  const mins = [490000, 500000, 1499999, 1500000, 2999999, 3000000, null];
  const tiers = mins.map((min) => moneyTierOf(makeBrand({ id: "x", fees: total(min) })));
  tiers.push(moneyTierOf(makeBrand({ id: "x", fees: {} })));
  expect(tiers).toEqual(["severance", "savings", "savings", "pension", "pension", "richDad", "secret", "secret"]);
});

const filterBrands = () => [
  makeBrand({ id: "a", industry: "drink", fees: total(300000) }),
  makeBrand({ id: "b", industry: "fried", fees: total(400000) }),
  makeBrand({ id: "c", industry: "drink", fees: total(800000) }),
  makeBrand({ id: "d", industry: "coffee", fees: total(300000) }),
];

test("ACT-02 職業加資金門檻篩選", () => {
  const filter: BrandFilter = { industries: ["drink", "fried"], tiers: ["severance"], query: "" };
  const ids = filterBrands()
    .filter((b) => matchesFilter(b, filter))
    .map((b) => b.id);
  expect(ids).toEqual(["a", "b"]);
});

test("ACT-03 條件全空回全部", () => {
  const ids = filterBrands()
    .filter((b) => matchesFilter(b, { industries: [], tiers: [], query: "" }))
    .map((b) => b.id);
  expect(ids).toEqual(["a", "b", "c", "d"]);
});

test("ACT-04 搜尋品牌名", () => {
  const brands = [
    makeBrand({ id: "p1", name: "珍奶實驗室" }),
    makeBrand({ id: "p2", name: "TEA TIME 珍奶舖" }),
    makeBrand({ id: "p3", name: "炸雞騎士團" }),
  ];
  const search = (query: string) =>
    brands.filter((b) => matchesFilter(b, { industries: [], tiers: [], query })).map((b) => b.id);
  expect(search("珍奶")).toEqual(["p1", "p2"]);
  expect(search("  珍奶  ")).toEqual(["p1", "p2"]);
  expect(search("tea time")).toEqual(["p2"]);
  expect(search("TeA")).toEqual(["p2"]);
  expect(search("   ")).toEqual(["p1", "p2", "p3"]);
});

const sortIds = (sort: BrandSort, brands: ReturnType<typeof makeBrand>[]) => sortBrands(brands, sort).map((b) => b.id);

const totalGroup = () => [
  makeBrand({ id: "t1", fees: total(800000) }),
  makeBrand({ id: "t2", fees: total(null) }),
  makeBrand({ id: "t3", fees: total(300000) }),
  makeBrand({ id: "t4", fees: {} }),
  makeBrand({ id: "t5", fees: total(300000) }),
];

test("ACT-05 四種排序,沒公開的排最後", () => {
  expect(sortIds("totalInvestmentAsc", totalGroup())).toEqual(["t3", "t5", "t1", "t2", "t4"]);

  const feeGroup = [
    makeBrand({ id: "f1", fees: fee(100000) }),
    makeBrand({ id: "f2", fees: fee(null) }),
    makeBrand({ id: "f3", fees: fee(50000) }),
  ];
  expect(sortIds("franchiseFeeAsc", feeGroup)).toEqual(["f3", "f1", "f2"]);

  const storeGroup = [
    makeBrand({ id: "s1", storeCount: { direct: 3, franchise: 10 } }),
    makeBrand({ id: "s2", storeCount: { direct: null, franchise: null } }),
    makeBrand({ id: "s3", storeCount: { direct: null, franchise: 50 } }),
    makeBrand({ id: "s4", storeCount: { direct: 0, franchise: 0 } }),
  ];
  expect(sortIds("storeCountDesc", storeGroup)).toEqual(["s3", "s1", "s4", "s2"]);

  const dateGroup = [
    makeBrand({ id: "d1", source: { url: "https://d1.example.com", fetchedAt: "2026-12-01T00:00:00Z" } }),
    makeBrand({ id: "d2", source: { url: "https://d2.example.com", fetchedAt: "2026-12-09T00:00:00Z" } }),
    makeBrand({ id: "d3", source: { url: "https://d3.example.com", fetchedAt: "2026-12-05T00:00:00Z" } }),
  ];
  expect(sortIds("fetchedAtDesc", dateGroup)).toEqual(["d2", "d3", "d1"]);
});

test("ACT-06 排序不改原陣列", () => {
  const input = totalGroup();
  const before = input.map((b) => b.id);
  const result = sortBrands(input, "totalInvestmentAsc");
  expect(input.map((b) => b.id)).toEqual(before);
  expect(result).not.toBe(input);
});

test("UNIT-07 countIndustries 算資料裡出現過幾種職業", () => {
  expect(countIndustries([])).toBe(0);
  const three = [
    makeBrand({ id: "a", industry: "drink" }),
    makeBrand({ id: "b", industry: "drink" }),
    makeBrand({ id: "c", industry: "fried" }),
  ];
  expect(countIndustries(three)).toBe(2);
  const parsed = parseBrandsFile(sample);
  expect(parsed.status).toBe("ok");
  if (parsed.status !== "ok") return;
  expect(countIndustries(parsed.value.brands)).toBe(18);
});
