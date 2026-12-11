/** 跑完的終端機摘要:每個品牌的結果、過時的品牌、有變化的品牌、新出現或改變的網址、被丟掉的連結。 */
import { BRANDS_FILE_PATH } from "./config";
import type { BrandOutcome } from "./types";
import type { Brand, BrandsFile, CrawlErrorCode } from "@/lib/brands/types";

export type Summary = {
  results: { id: string; ok: boolean; code: CrawlErrorCode | null }[];
  stale: { id: string; reason: CrawlErrorCode }[];
  changed: string[];
  newUrls: { id: string; field: string; url: string }[];
  dropped: { id: string; url: string }[];
};

/** 摘要最後兩行要的資訊:有沒有寫檔、轉座標筆數,和前面要提醒的事 */
export type SummaryExtra = {
  written: boolean;
  reason?: string;
  geocode: { queried: number; cached: number };
  warnings: string[];
};

/** 比對有沒有變化時不看抓取時間(每次都會變) */
function withoutFetchedAt(brand: Brand): string {
  return JSON.stringify({ ...brand, source: { ...brand.source, fetchedAt: "" } });
}

/** 品牌上所有對外連結:欄位名和網址 */
function urlsOf(brand: Brand): { field: string; url: string }[] {
  const urls: { field: string; url: string | null }[] = [
    { field: "franchiseUrl", url: brand.franchiseUrl },
    { field: "formUrl", url: brand.contacts.formUrl },
    { field: "line", url: brand.contacts.line },
    ...brand.briefings.map((b) => ({ field: "briefing", url: b.url })),
  ];
  return urls.flatMap(({ field, url }) => (url === null ? [] : [{ field, url }]));
}

export function buildSummary({
  previous,
  next,
  outcomes,
}: {
  previous: BrandsFile;
  next: BrandsFile;
  outcomes: BrandOutcome[];
}): Summary {
  const before = new Map(previous.brands.map((b) => [b.id, b]));
  const changed: string[] = [];
  const newUrls: Summary["newUrls"] = [];
  const stale: Summary["stale"] = [];

  for (const brand of next.brands) {
    const old = before.get(brand.id);
    if (brand.freshness.status === "stale") stale.push({ id: brand.id, reason: brand.freshness.reason });
    if (old === undefined || withoutFetchedAt(old) !== withoutFetchedAt(brand)) changed.push(brand.id);
    const oldUrls = new Set(old ? urlsOf(old).map((u) => `${u.field} ${u.url}`) : []);
    for (const { field, url } of urlsOf(brand)) {
      if (!oldUrls.has(`${field} ${url}`)) newUrls.push({ id: brand.id, field, url });
    }
  }

  return {
    results: outcomes.map((o) => ({ id: o.id, ok: o.status === "done", code: o.status === "failed" ? o.code : null })),
    stale,
    changed,
    newUrls,
    dropped: outcomes.flatMap((o) => o.droppedLinks.map((url) => ({ id: o.id, url }))),
  };
}

function section(title: string, lines: string[]): string[] {
  return [title, ...(lines.length > 0 ? lines.map((l) => `  ${l}`) : ["  (無)"]), ""];
}

export function formatSummary(summary: Summary, extra: SummaryExtra): string {
  const lines = [
    ...extra.warnings.map((w) => `注意:${w}`),
    ...section(
      "各品牌結果",
      summary.results.map((r) => (r.ok ? `${r.id} 成功` : `${r.id} 失敗 ${r.code}`)),
    ),
    ...section(
      "過時的品牌",
      summary.stale.map((s) => `${s.id} ${s.reason}`),
    ),
    ...section("有變化的品牌", summary.changed),
    ...section(
      "新出現或改變的網址",
      summary.newUrls.map((u) => `${u.id} ${u.field} ${u.url}`),
    ),
    ...section(
      "被丟掉的連結",
      summary.dropped.map((d) => `${d.id} ${d.url}`),
    ),
    `轉座標:查 ${extra.geocode.queried} 筆、快取 ${extra.geocode.cached} 筆`,
    extra.written ? `已寫入 ${BRANDS_FILE_PATH}` : `失敗:沒有寫檔${extra.reason ? `(${extra.reason})` : ""}`,
  ];
  return lines.join("\n");
}
