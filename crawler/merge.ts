/** 合併這次結果和上次資料:成功用新的、失敗保留上次並標過時、名單上沒有的拿掉(docs/tech-v1.md「狀態」)。 */
import { BRANDS_SCHEMA_VERSION } from "@/lib/brands/constants";
import type { Brand, BrandsFile } from "@/lib/brands/types";
import type { BrandOutcome } from "./types";

type MergeInput = {
  /** 品牌名單;只用 id,輸出照這個順序 */
  sources: { id: string }[];
  previous: BrandsFile;
  /** 只含這次有跑的品牌 */
  outcomes: BrandOutcome[];
  /** --only 指定的品牌 id;沒指定是 null(沒跑的品牌看 outcomes 有沒有,不靠這個值) */
  only: string | null;
  now: () => Date;
};

/** 上次的資料標過時:已經過時就保留原本的 since,reason 換成這次的代碼 */
function markStale(brand: Brand, reason: Extract<BrandOutcome, { status: "failed" }>["code"], now: Date): Brand {
  const since = brand.freshness.status === "stale" ? brand.freshness.since : now.toISOString();
  return { ...brand, freshness: { status: "stale", since, reason } };
}

export function mergeWithPrevious({ sources, previous, outcomes, now }: MergeInput): BrandsFile {
  const current = now();
  const brands: Brand[] = [];
  for (const { id } of sources) {
    const outcome = outcomes.find((o) => o.id === id);
    const before = previous.brands.find((b) => b.id === id);
    if (outcome?.status === "done") {
      brands.push(outcome.brand);
    } else if (before) {
      brands.push(outcome ? markStale(before, outcome.code, current) : before);
    }
  }
  return { schemaVersion: BRANDS_SCHEMA_VERSION, generatedAt: current.toISOString(), brands };
}
