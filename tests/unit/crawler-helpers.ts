/** 爬蟲測試用的假依賴:抓網頁、查公司、轉座標、現在時間都換成假的,並記下每次呼叫的參數。 */
import type { AdapterContext, CrawlDeps } from "../../crawler/types";

/** 假依賴預設的「現在」 */
export const FAKE_NOW = new Date("2026-12-10T08:00:00.000Z");

/** 解析規則測試用的背景:抓取時間 = FAKE_NOW */
export const ADAPTER_CONTEXT: AdapterContext = { fetchedAt: FAKE_NOW };

export type FakeCalls = {
  fetchPage: string[];
  lookupCompany: string[];
  geocode: string[];
};

/** 造一組假依賴;overrides 蓋掉某個依賴的行為,呼叫照樣會被記下來 */
export function fakeDeps(overrides: Partial<CrawlDeps> = {}): { deps: CrawlDeps; calls: FakeCalls } {
  const calls: FakeCalls = { fetchPage: [], lookupCompany: [], geocode: [] };
  const base: CrawlDeps = {
    fetchPage: async (url) => ({ status: "ok", value: { html: "", finalUrl: url } }),
    lookupCompany: async () => null,
    geocode: async () => ({ status: "ok", value: { lat: 25.0478, lng: 121.517 } }),
    now: () => FAKE_NOW,
  };
  const deps: CrawlDeps = {
    fetchPage: async (url) => {
      calls.fetchPage.push(url);
      return (overrides.fetchPage ?? base.fetchPage)(url);
    },
    lookupCompany: async (taxId) => {
      calls.lookupCompany.push(taxId);
      return (overrides.lookupCompany ?? base.lookupCompany)(taxId);
    },
    geocode: async (address) => {
      calls.geocode.push(address);
      return (overrides.geocode ?? base.geocode)(address);
    },
    now: overrides.now ?? base.now,
  };
  return { deps, calls };
}
