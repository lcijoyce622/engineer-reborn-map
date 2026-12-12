/** 品牌規則:資金門檻、篩選、排序(純計算,docs/tech-v1.md「領域」)。 */
import { MONEY_TIER_IDS, MONEY_TIERS } from "./constants";
import type { Brand, BrandFilter, BrandSort, MoneyTier } from "./types";

/** 用總投資最小值算資金門檻;沒公開就是 secret */
export function moneyTierOf(brand: Brand): MoneyTier {
  const min = brand.fees.totalInvestment?.min ?? null;
  if (min === null) return "secret";
  for (let i = MONEY_TIER_IDS.length - 1; i >= 0; i--) {
    const tier = MONEY_TIER_IDS[i];
    const minAmount = MONEY_TIERS[tier].minAmount;
    if (minAmount !== null && min >= minAmount) return tier;
  }
  return "secret";
}

/** 資料裡出現過幾種職業(開場的「偵測到 N 種」) */
export function countIndustries(brands: readonly Brand[]): number {
  return new Set(brands.map((b) => b.industry)).size;
}

/** 三個條件都要符合;空陣列、空白搜尋字串都是不篩 */
export function matchesFilter(brand: Brand, filter: BrandFilter): boolean {
  if (filter.industries.length > 0 && !filter.industries.includes(brand.industry)) return false;
  if (filter.tiers.length > 0 && !filter.tiers.includes(moneyTierOf(brand))) return false;
  const query = filter.query.trim().toLowerCase();
  if (query !== "" && !brand.name.toLowerCase().includes(query)) return false;
  return true;
}

function storeCountOf(brand: Brand): number | null {
  const { direct, franchise } = brand.storeCount;
  if (direct === null && franchise === null) return null;
  return (direct ?? 0) + (franchise ?? 0);
}

type SortRule = { value: (brand: Brand) => number | null; direction: "asc" | "desc" };

const SORT_RULES: Record<BrandSort, SortRule> = {
  totalInvestmentAsc: { value: (b) => b.fees.totalInvestment?.min ?? null, direction: "asc" },
  franchiseFeeAsc: { value: (b) => b.fees.franchiseFee?.min ?? null, direction: "asc" },
  storeCountDesc: { value: storeCountOf, direction: "desc" },
  fetchedAtDesc: { value: (b) => Date.parse(b.source.fetchedAt), direction: "desc" },
};

/** 回新陣列;沒公開(null)排最後,同值依 id 由小到大 */
export function sortBrands(brands: Brand[], sort: BrandSort): Brand[] {
  const { value, direction } = SORT_RULES[sort];
  return [...brands].sort((a, b) => {
    const va = value(a);
    const vb = value(b);
    if (va !== vb) {
      if (va === null) return 1;
      if (vb === null) return -1;
      return direction === "asc" ? va - vb : vb - va;
    }
    return a.id < b.id ? -1 : 1;
  });
}
