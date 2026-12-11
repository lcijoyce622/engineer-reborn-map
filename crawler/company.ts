/** 政府公司登記資料:用統編查公司名和登記地址;只讀這兩個欄位,其他欄位(含負責人)一律不讀。 */
import { COMPANY_LOOKUP_DELAY_MS, FETCH_TIMEOUT_MS, GCIS_COMPANY_API, USER_AGENT } from "./config";
import type { CompanyInfo, CrawlDeps } from "./types";

/** 查不到、API 失敗、統編是 null 都回 null(不算爬蟲失敗) */
export async function lookupCompany(taxId: string | null, fetchImpl: typeof fetch = fetch): Promise<CompanyInfo | null> {
  if (taxId === null) return null;
  const url = new URL(GCIS_COMPANY_API);
  url.searchParams.set("$format", "json");
  url.searchParams.set("$filter", `Business_Accounting_NO eq ${taxId}`);
  url.searchParams.set("$skip", "0");
  url.searchParams.set("$top", "1");

  try {
    const res = await fetchImpl(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (res.status !== 200) return null;
    const rows: unknown = JSON.parse(await res.text());
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const row: unknown = rows[0];
    if (typeof row !== "object" || row === null) return null;
    const name = "Company_Name" in row ? row.Company_Name : undefined;
    const address = "Company_Location" in row ? row.Company_Location : undefined;
    if (typeof name !== "string" || typeof address !== "string" || name === "" || address === "") return null;
    return { name, address };
  } catch {
    // 連不上、逾時、回的不是 JSON:技術設計規定查不到政府資料不算爬蟲失敗,統編照樣保留
    return null;
  }
}

type CompanyLookupOptions = {
  fetchImpl: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
};

/** 產生查公司資料的函式:兩次查詢之間至少隔 COMPANY_LOOKUP_DELAY_MS */
export function createCompanyLookup({ fetchImpl, sleep, now }: CompanyLookupOptions): CrawlDeps["lookupCompany"] {
  let lastAt: number | null = null;
  return async (taxId) => {
    if (lastAt !== null) {
      const wait = lastAt + COMPANY_LOOKUP_DELAY_MS - now();
      if (wait > 0) await sleep(wait);
    }
    lastAt = now();
    return lookupCompany(taxId, fetchImpl);
  };
}
