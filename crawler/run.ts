/** 跑爬蟲:每個品牌照狀態 抓 → 解析 → 補公司資料 → 轉座標 → 單獨驗證,任一步失敗就停在那個品牌(docs/tech-v1.md「狀態」)。 */
import { brandSchema } from "@/lib/brands/schema";
import type { Brand, CrawlErrorCode } from "@/lib/brands/types";
import { normalizeAddress } from "./geocode";
import type { BrandSource } from "./sourceSchema";
import type { AdapterOutput, BrandOutcome, CrawlDeps } from "./types";
import { filterLinks } from "./urls";

function failed(id: string, code: CrawlErrorCode, message: string, droppedLinks: string[] = []): BrandOutcome {
  return { id, status: "failed", code, message, droppedLinks };
}

/** 官網上才有的欄位全部是空的:當成解析失敗,不拿空資料覆蓋上次的 */
export function isEmptyOutput(output: AdapterOutput): boolean {
  const { fees, storeCount, areaPing, briefings, contacts, hqAddress, companyName } = output;
  return (
    Object.keys(fees).length === 0 &&
    storeCount.direct === null &&
    storeCount.franchise === null &&
    areaPing === null &&
    briefings.length === 0 &&
    contacts.phone === null &&
    contacts.line === null &&
    contacts.email === null &&
    contacts.formUrl === null &&
    hqAddress === null &&
    companyName === null
  );
}

function issuesOf(error: { issues: { path: PropertyKey[]; message: string }[] }): string {
  return error.issues.map((issue) => `${issue.path.map(String).join(".")}:${issue.message}`).join(";");
}

/** 跑一個品牌;不會丟錯,所有失敗都變成 failed(code) */
export async function crawlBrand(source: BrandSource, deps: CrawlDeps): Promise<BrandOutcome> {
  const { id } = source;

  // fetching
  const page = await deps.fetchPage(source.franchiseUrl);
  if (page.status === "error") return failed(id, page.error.code, page.error.message);

  // parsing
  let parsed: ReturnType<typeof source.adapter>;
  try {
    parsed = source.adapter(page.value.html, { fetchedAt: deps.now() });
  } catch (error) {
    return failed(id, "PARSE_FAILED", `解析規則丟錯:${error instanceof Error ? error.message : String(error)}`);
  }
  if (parsed.status === "error") return failed(id, "PARSE_FAILED", parsed.error.message);
  const { output, droppedLinks } = filterLinks(parsed.value, page.value.finalUrl);
  if (isEmptyOutput(output)) return failed(id, "PARSE_FAILED", "解析出來的欄位全部是空的", droppedLinks);

  // enriching:政府資料查不到不算失敗
  const company = source.taxId ? await deps.lookupCompany(source.taxId) : null;
  const address = source.hqOverride?.address ?? company?.address ?? output.hqAddress;
  if (!address) return failed(id, "GEOCODE_FAILED", "找不到總部地址(沒有手動座標、政府資料、官網地址)", droppedLinks);
  const companyName = company?.name ?? output.companyName;
  if (!companyName) return failed(id, "INVALID_RECORD", "找不到公司名(沒有統編、官網也沒寫)", droppedLinks);
  const normalized = normalizeAddress(address);
  if (!normalized) return failed(id, "GEOCODE_FAILED", `地址看不懂,拆不出縣市和路名:${address}`, droppedLinks);

  // geocoding:有手動座標就不查
  let lat: number;
  let lng: number;
  if (source.hqOverride) {
    ({ lat, lng } = source.hqOverride);
  } else {
    const point = await deps.geocode(address);
    if (point.status === "error") return failed(id, "GEOCODE_FAILED", point.error.message, droppedLinks);
    ({ lat, lng } = point.value);
  }

  const brand: Brand = {
    id,
    name: source.name,
    industry: source.industry,
    company: { name: companyName, taxId: source.taxId },
    franchiseUrl: source.franchiseUrl,
    locations: [{ kind: "hq", address, city: normalized.city, lat, lng }],
    fees: output.fees,
    storeCount: output.storeCount,
    areaPing: output.areaPing,
    briefings: output.briefings,
    contacts: output.contacts,
    source: { url: source.franchiseUrl, fetchedAt: deps.now().toISOString() },
    freshness: { status: "fresh" },
  };
  const checked = brandSchema.safeParse(brand);
  if (!checked.success) return failed(id, "INVALID_RECORD", issuesOf(checked.error), droppedLinks);
  return { id, status: "done", brand: checked.data, droppedLinks };
}

export type RunCrawlInput = {
  sources: BrandSource[];
  /** 只抓這個品牌;null = 全部 */
  only: string | null;
  deps: CrawlDeps;
  /** 每個品牌跑完通知一次(印進度用) */
  onBrandDone?: (outcome: BrandOutcome, index: number, total: number) => void;
};

/** 依名單順序一個一個跑;--only 時其他品牌不碰任何外部服務 */
export async function runCrawl({ sources, only, deps, onBrandDone }: RunCrawlInput): Promise<BrandOutcome[]> {
  const targets = only === null ? sources : sources.filter((source) => source.id === only);
  const outcomes: BrandOutcome[] = [];
  for (const [index, source] of targets.entries()) {
    const outcome = await crawlBrand(source, deps);
    outcomes.push(outcome);
    onBrandDone?.(outcome, index, targets.length);
  }
  return outcomes;
}
