import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { BrandDetail } from "../../app/_components/brand/BrandDetail";
import { brandIdFrom } from "../../app/_components/brand/useBrandUrl";
import { fillCopy } from "../../app/_components/fillCopy";
import {
  EMPTY_FILTER,
  countActiveFilters,
  filterFromSearchParams,
  filterToSearchParams,
  toggleIndustry,
  toggleTier,
} from "../../app/_components/filters/filterParams";
import { MAX_QUERY_LENGTH } from "../../lib/brands/constants";
import { makeBrand } from "./brand-builder";

const LONG_QUERY = "珍".repeat(MAX_QUERY_LENGTH + 1);

test("UNIT-01 網址參數轉成篩選條件", () => {
  expect(filterFromSearchParams(new URLSearchParams("industry=fried,drink&tier=savings&q=  珍奶  "))).toEqual({
    industries: ["drink", "fried"],
    tiers: ["savings"],
    query: "珍奶",
  });
  expect(filterFromSearchParams(new URLSearchParams("industry=abc&tier=xyz"))).toEqual(EMPTY_FILTER);
  expect(filterFromSearchParams(new URLSearchParams("industry=drink,abc,drink")).industries).toEqual(["drink"]);
  expect(filterFromSearchParams(new URLSearchParams("tier=")).tiers).toEqual([]);
  expect(filterFromSearchParams(new URLSearchParams(`q=${LONG_QUERY}`)).query).toBe("珍".repeat(MAX_QUERY_LENGTH));
  expect(filterFromSearchParams(new URLSearchParams(""))).toEqual(EMPTY_FILTER);
});

test("UNIT-07 切換職業、門檻與計算已選數量", () => {
  expect(toggleIndustry(EMPTY_FILTER, "drink").industries).toEqual(["drink"]);
  expect(toggleIndustry({ ...EMPTY_FILTER, industries: ["drink", "fried"] }, "drink").industries).toEqual(["fried"]);
  expect(toggleTier({ ...EMPTY_FILTER, tiers: ["savings"] }, "severance").tiers).toEqual(["severance", "savings"]);
  expect(countActiveFilters({ industries: ["drink"], tiers: ["savings", "secret"], query: "珍奶" })).toBe(3);
});

test("UNIT-02 篩選條件轉成網址參數與來回轉換", () => {
  expect(filterToSearchParams(EMPTY_FILTER).toString()).toBe("");
  const filter = { industries: ["fried", "drink"] as const, tiers: ["secret", "severance"] as const, query: "珍奶" };
  const params = filterToSearchParams({ industries: [...filter.industries], tiers: [...filter.tiers], query: filter.query });
  expect(params.toString()).toBe("industry=drink%2Cfried&tier=severance%2Csecret&q=%E7%8F%8D%E5%A5%B6");
  expect(filterFromSearchParams(params)).toEqual({
    industries: ["drink", "fried"],
    tiers: ["severance", "secret"],
    query: "珍奶",
  });
});

test("UNIT-05 網址上的品牌 id", () => {
  const brands = [makeBrand({ id: "pearl-lab" })];
  expect(brandIdFrom(new URLSearchParams("brand=pearl-lab"), brands)).toBe("pearl-lab");
  expect(brandIdFrom(new URLSearchParams("brand=不存在"), brands)).toBeNull();
  expect(brandIdFrom(new URLSearchParams("brand="), brands)).toBeNull();
  expect(brandIdFrom(new URLSearchParams(""), brands)).toBeNull();
});

test("UNIT-06 文案填值", () => {
  expect(fillCopy("符合 {match} / 全部 {total} 個品牌", { match: 1, total: 11 })).toBe("符合 1 / 全部 11 個品牌");
  expect(fillCopy("看 {count} 個結果", {})).toBe("看 {count} 個結果");
});

test("ERR-04 外部文字不當 HTML", () => {
  // 面板內文會顯示公司名(品牌名在面板標題),惡意字串放在這裡才測得到
  const html = renderToStaticMarkup(
    createElement(BrandDetail, { brand: makeBrand({ id: "xss", company: { name: "<img src=x onerror=alert(1)>", taxId: null } }) }),
  );
  expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
  expect(html).not.toContain("<img src=x");
});
