/** 跑爬蟲:每個品牌照狀態 抓 → 解析 → 補公司資料 → 轉座標 → 單獨驗證,任一步失敗就停在那個品牌(docs/tech-v1.md「狀態」)。 */
import { brandSchema } from "@/lib/brands/schema";
import type { Brand, BrandsFile, CrawlErrorCode } from "@/lib/brands/types";
import { computeFeeNote, mergeFees } from "./fees";
import type { FeePart } from "./fees";
import { normalizeAddress } from "./geocode";
import type { BrandSource } from "./sourceSchema";
import type { AdapterOutput, BrandOutcome, CrawlDeps, FeePageFailure } from "./types";
import { filterLinks } from "./urls";

function failed(id: string, code: CrawlErrorCode, message: string, droppedLinks: string[] = []): BrandOutcome {
  return { id, status: "failed", code, message, droppedLinks };
}

/** 官網上才有的欄位全部是空的:當成解析失敗,不拿空資料覆蓋上次的 */
export function isEmptyOutput(output: AdapterOutput): boolean {
  const { fees, storeCount, areaPing, briefings, contacts, hqAddress, companyName, feeNoteText } = output;
  return (
    Object.keys(fees).length === 0 &&
    !feeNoteText &&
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

type FeePagesResult = { parts: FeePart[]; noteText: { text: string; url: string } | null; failures: FeePageFailure[] };

/**
 * 抓名單上的費用頁:成功的交給費用合併;失敗的不算品牌失敗,改用上次資料裡來自那一頁的費用(來源和抓取時間照上次)。
 */
async function crawlFeePages(source: BrandSource, deps: CrawlDeps, previous: Brand | null, fetchedAt: string): Promise<FeePagesResult> {
  const result: FeePagesResult = { parts: [], noteText: null, failures: [] };
  for (const feePage of source.feePages) {
    const page = await deps.fetchPage(feePage.url);
    let failure: FeePageFailure | null = null;
    if (page.status === "error") {
      failure = { url: feePage.url, code: page.error.code, message: page.error.message };
    } else {
      try {
        const parsed = feePage.adapter(page.value.html, { fetchedAt: deps.now() });
        if (parsed.status === "error") {
          failure = { url: feePage.url, code: "PARSE_FAILED", message: parsed.error.message };
        } else {
          result.parts.push({ fees: parsed.value.fees, url: feePage.url, fetchedAt });
          if (parsed.value.feeNoteText && !result.noteText) result.noteText = { text: parsed.value.feeNoteText, url: feePage.url };
        }
      } catch (error) {
        const message = `費用頁解析規則丟錯:${error instanceof Error ? error.message : String(error)}`;
        failure = { url: feePage.url, code: "PARSE_FAILED", message };
      }
    }
    if (failure) {
      result.failures.push(failure);
      for (const [key, money] of Object.entries(previous?.fees ?? {})) {
        if (money && money.source.url === feePage.url) {
          const { source: prevSource, ...value } = money;
          result.parts.push({ fees: { [key]: value }, url: prevSource.url, fetchedAt: prevSource.fetchedAt });
        }
      }
    }
  }
  return result;
}

/** 跑一個品牌;不會丟錯,所有失敗都變成 failed(code)。previous = 上次資料裡的這個品牌(費用頁失敗時沿用) */
export async function crawlBrand(source: BrandSource, deps: CrawlDeps, previous: Brand | null = null): Promise<BrandOutcome> {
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

  // fees:加盟頁在前、費用頁照名單順序;合併後每筆帶來源,再判斷費用說明
  const fetchedAt = deps.now().toISOString();
  const feePages = await crawlFeePages(source, deps, previous, fetchedAt);
  const fees = mergeFees([{ fees: output.fees, url: source.franchiseUrl, fetchedAt }, ...feePages.parts]);
  const franchiseNote = output.feeNoteText ? { text: output.feeNoteText, url: source.franchiseUrl } : null;
  const { note: feeNote, unconfirmed: feeNoteUnconfirmed } = computeFeeNote({
    fees,
    noteText: franchiseNote ?? feePages.noteText,
    feeHint: source.feeHint,
    franchiseUrl: source.franchiseUrl,
    previous: previous?.feeNote ?? null,
  });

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
    fees,
    storeCount: output.storeCount,
    areaPing: output.areaPing,
    briefings: output.briefings,
    contacts: output.contacts,
    source: { url: source.franchiseUrl, fetchedAt },
    freshness: { status: "fresh" },
    feeNote,
  };
  const checked = brandSchema.safeParse(brand);
  if (!checked.success) return failed(id, "INVALID_RECORD", issuesOf(checked.error), droppedLinks);
  return { id, status: "done", brand: checked.data, droppedLinks, feePageFailures: feePages.failures, feeNoteUnconfirmed };
}

export type RunCrawlInput = {
  sources: BrandSource[];
  /** 只抓這個品牌;null = 全部 */
  only: string | null;
  deps: CrawlDeps;
  /** 每個品牌跑完通知一次(印進度用) */
  onBrandDone?: (outcome: BrandOutcome, index: number, total: number) => void;
  /** 上次的資料檔(費用頁失敗時沿用、費用說明沒依據時沿用);第一次跑是 null */
  previous?: BrandsFile | null;
};

/** 依名單順序一個一個跑;--only 時其他品牌不碰任何外部服務 */
export async function runCrawl({ sources, only, deps, onBrandDone, previous = null }: RunCrawlInput): Promise<BrandOutcome[]> {
  const targets = only === null ? sources : sources.filter((source) => source.id === only);
  const previousById = new Map((previous?.brands ?? []).map((brand) => [brand.id, brand]));
  const outcomes: BrandOutcome[] = [];
  for (const [index, source] of targets.entries()) {
    const outcome = await crawlBrand(source, deps, previousById.get(source.id) ?? null);
    outcomes.push(outcome);
    onBrandDone?.(outcome, index, targets.length);
  }
  return outcomes;
}
