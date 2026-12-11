/** 爬蟲進入點:npm run crawl(全部品牌)或 npm run crawl -- --only <品牌 id>;只在本機手動跑。 */
import { parseArgs } from "./args";
import { createCompanyLookup } from "./company";
import { FETCH_DELAY_MS } from "./config";
import { createPoliteFetcher } from "./fetchPage";
import { createGeocoder } from "./geocode";
import { mergeWithPrevious } from "./merge";
import { runCrawl } from "./run";
import { brandSourcesSchema } from "./sourceSchema";
import { BRAND_SOURCES } from "./sources";
import { readGeocodeCache, readPrevious, writeBrandsFile, writeGeocodeCache } from "./store";
import { buildSummary, formatSummary } from "./summary";
import type { CrawlDeps } from "./types";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function main(): Promise<number> {
  const sources = brandSourcesSchema.parse(BRAND_SOURCES);
  const args = parseArgs(process.argv.slice(2), sources.map((source) => source.id));
  if (args.status === "error") {
    console.error(args.error.message);
    return 1;
  }
  const { only } = args.value;

  const { file: previous, warning } = readPrevious(undefined, new Map(sources.map((source) => [source.id, source.feeHint])));
  const cache = readGeocodeCache();
  const geocoder = createGeocoder({ fetchImpl: fetch, sleep, cache });
  const fetcher = createPoliteFetcher({ sleep, now: () => Date.now() });
  const deps: CrawlDeps = {
    fetchPage: (url) => fetcher.fetchPage(url),
    lookupCompany: createCompanyLookup({ fetchImpl: fetch, sleep, now: () => Date.now() }),
    geocode: (address) => geocoder.geocode(address),
    now: () => new Date(),
  };

  const total = only === null ? sources.length : 1;
  console.log(`開始抓 ${total} 個品牌(同一個網站間隔至少 ${FETCH_DELAY_MS / 1000} 秒)…`);
  const outcomes = await runCrawl({
    sources,
    only,
    deps,
    previous,
    onBrandDone: (outcome, index, count) => {
      const result = outcome.status === "done" ? "成功" : `失敗 ${outcome.code}:${outcome.message}`;
      console.log(`[${index + 1}/${count}] ${outcome.id} ${result}`);
    },
  });

  const next = mergeWithPrevious({ sources, previous, outcomes, only, now: deps.now });
  const written = writeBrandsFile(next);
  // 查到的座標是對的,資料檔沒寫成也照樣存
  writeGeocodeCache(cache);

  const summary = buildSummary({ previous, next, outcomes });
  console.log(
    formatSummary(summary, {
      written: written.status === "ok",
      reason: written.status === "error" ? written.error.message : undefined,
      geocode: geocoder.stats(),
      warnings: warning ? [warning] : [],
    }),
  );
  return written.status === "ok" ? 0 : 1;
}

process.exitCode = await main();
