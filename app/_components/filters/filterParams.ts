/** 篩選條件 ↔ 網址參數(docs/tech-v1.md「網址」):`?industry=drink,fried&tier=severance&q=珍奶` */
import { INDUSTRY_IDS, MAX_QUERY_LENGTH, MONEY_TIER_IDS, type IndustryId, type MoneyTier } from "@/lib/brands/constants";
import type { BrandFilter } from "@/lib/brands/types";

export const FILTER_PARAM = { industry: "industry", tier: "tier", query: "q" } as const;
export const LIST_SEPARATOR = ",";
export const EMPTY_FILTER: BrandFilter = { industries: [], tiers: [], query: "" };

/** 依常數順序、不重複,只留認得的值(不用型別轉換:用 Set<string> 的 has 縮窄) */
function pickKnown<T extends string>(ids: readonly T[], values: Iterable<string>): T[] {
  const wanted = new Set<string>(values);
  return ids.filter((id) => wanted.has(id));
}

function listOf(params: URLSearchParams, key: string): string[] {
  return (params.get(key) ?? "").split(LIST_SEPARATOR);
}

function normalizeQuery(query: string): string {
  return query.trim().slice(0, MAX_QUERY_LENGTH).trim();
}

/** 網址參數亂填都當沒篩選:不認得的值丟掉、重複只留一個、搜尋字去空白並截到上限 */
export function filterFromSearchParams(params: URLSearchParams): BrandFilter {
  return {
    industries: pickKnown(INDUSTRY_IDS, listOf(params, FILTER_PARAM.industry)),
    tiers: pickKnown(MONEY_TIER_IDS, listOf(params, FILTER_PARAM.tier)),
    query: normalizeQuery(params.get(FILTER_PARAM.query) ?? ""),
  };
}

/** 空的條件不寫進網址 */
export function filterToSearchParams(filter: BrandFilter): URLSearchParams {
  const params = new URLSearchParams();
  const industries = pickKnown(INDUSTRY_IDS, filter.industries);
  const tiers = pickKnown(MONEY_TIER_IDS, filter.tiers);
  const query = filter.query.trim();
  if (industries.length > 0) params.set(FILTER_PARAM.industry, industries.join(LIST_SEPARATOR));
  if (tiers.length > 0) params.set(FILTER_PARAM.tier, tiers.join(LIST_SEPARATOR));
  if (query !== "") params.set(FILTER_PARAM.query, query);
  return params;
}

function toggled<T extends string>(ids: readonly T[], current: readonly T[], id: T): T[] {
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  return ids.filter((item) => next.includes(item));
}

export function toggleIndustry(filter: BrandFilter, id: IndustryId): BrandFilter {
  return { ...filter, industries: toggled(INDUSTRY_IDS, filter.industries, id) };
}

export function toggleTier(filter: BrandFilter, id: MoneyTier): BrandFilter {
  return { ...filter, tiers: toggled(MONEY_TIER_IDS, filter.tiers, id) };
}

/** 已選的職業數加門檻數(搜尋字不算) */
export function countActiveFilters(filter: BrandFilter): number {
  return filter.industries.length + filter.tiers.length;
}
