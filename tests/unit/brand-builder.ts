import { BRANDS_SCHEMA_VERSION } from "../../lib/brands/constants";
import type { Brand, Money } from "../../lib/brands/types";

/** 測試用的費用來源:官網、固定網址和時間 */
export const TEST_FEE_SOURCE: Money["source"] = {
  kind: "official",
  name: "官網",
  url: "https://example.com/franchise",
  fetchedAt: "2026-12-09T00:00:00Z",
};

/** 造一筆金額(帶測試用來源) */
export function makeMoney(min: number | null, max: number | null = min, period: Money["period"] = "once"): Money {
  return { raw: "x", min, max, period, source: TEST_FEE_SOURCE };
}

/** 造一筆合格的 fresh 品牌;要造壞資料時,展開後覆蓋欄位再丟給 parseBrandsFile(參數型別是 unknown) */
export function makeBrand(overrides: Partial<Brand> & { id: string }): Brand {
  return {
    name: "測試品牌",
    industry: "drink",
    company: { name: "範例測試股份有限公司", taxId: null },
    franchiseUrl: `https://${overrides.id}.example.com`,
    locations: [{ kind: "hq", address: "臺北市範例路1號", city: "臺北市", lat: 25.0478, lng: 121.517 }],
    fees: {},
    storeCount: { direct: null, franchise: null },
    areaPing: null,
    briefings: [],
    contacts: { phone: null, line: null, email: null, formUrl: null },
    source: { url: `https://${overrides.id}.example.com`, fetchedAt: "2026-12-09T00:00:00Z" },
    freshness: { status: "fresh" },
    feeNote: { status: "notMentioned", text: null, url: `https://${overrides.id}.example.com` },
    ...overrides,
  };
}

/** 把品牌包成整份資料檔 */
export function makeFile(brands: unknown[]): Record<string, unknown> {
  return { schemaVersion: BRANDS_SCHEMA_VERSION, generatedAt: "2026-12-10T00:00:00Z", brands };
}
