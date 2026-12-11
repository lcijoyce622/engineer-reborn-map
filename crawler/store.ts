/** 讀寫資料檔和座標快取:讀上次資料壞掉就當第一次跑;寫檔前整份再驗一次,先寫暫存檔再改名。 */
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import { BRANDS_FILE_PATH, GEOCODE_CACHE_PATH } from "./config";
import { computeFeeNote, mergeFees } from "./fees";
import type { FeeHint } from "./fees";
import { geocodeCacheSchema } from "./geocode";
import type { GeocodeCache } from "./geocode";
import { BRANDS_SCHEMA_VERSION } from "@/lib/brands/constants";
import { brandSchema, moneyValueSchema, parseBrandsFile } from "@/lib/brands/schema";
import type { Brand, BrandsFile, Result } from "@/lib/brands/types";

const FIRST_RUN_WARNING = "上次的資料檔讀不到,當成第一次跑";
const EMPTY_GENERATED_AT = "1970-01-01T00:00:00Z";

const brandsPath = (path?: string) => resolve(process.cwd(), path ?? BRANDS_FILE_PATH);
const cachePath = (path?: string) => resolve(process.cwd(), path ?? GEOCODE_CACHE_PATH);

/** 先寫暫存檔再改名,寫到一半中斷不會留下壞檔;JSON 縮排 2、結尾換行 */
function writeJsonAtomic(path: string, value: unknown): void {
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tmp, path);
}

// 版本 1 的資料檔(費用沒有來源、品牌沒有費用說明):只用來讀舊檔並換算
const brandV1Schema = brandSchema.omit({ fees: true, feeNote: true }).extend({
  fees: z.strictObject({
    franchiseFee: moneyValueSchema.optional(),
    deposit: moneyValueSchema.optional(),
    royalty: moneyValueSchema.optional(),
    fitout: moneyValueSchema.optional(),
    totalInvestment: moneyValueSchema.optional(),
  }),
});
const brandsFileV1Schema = z.strictObject({ schemaVersion: z.literal(1), generatedAt: z.string(), brands: z.array(brandV1Schema) });

/** 版本 1 → 2:費用都當官網、來源是加盟頁和品牌的抓取時間;費用說明照規則算(用名單標記) */
function upgradeFromV1(file: z.infer<typeof brandsFileV1Schema>, hints: ReadonlyMap<string, FeeHint>): BrandsFile {
  const brands = file.brands.map((brand): Brand => {
    const fees = mergeFees([{ fees: brand.fees, url: brand.franchiseUrl, fetchedAt: brand.source.fetchedAt }]);
    const { note } = computeFeeNote({
      fees,
      noteText: null,
      feeHint: hints.get(brand.id) ?? null,
      franchiseUrl: brand.franchiseUrl,
      previous: null,
    });
    return { ...brand, fees, feeNote: note };
  });
  return { schemaVersion: BRANDS_SCHEMA_VERSION, generatedAt: file.generatedAt, brands };
}

/**
 * 讀上次的資料;舊版(版本 1)自動換算。不見、不是 JSON、格式不對都不丟錯,當成第一次跑並附一行提醒。
 * hints = 名單上的費用標記(品牌 id → imageOnly／notMentioned),換算舊版時判斷費用說明用。
 */
export function readPrevious(
  path?: string,
  hints: ReadonlyMap<string, FeeHint> = new Map(),
): { file: BrandsFile; warning: string | null } {
  try {
    const raw: unknown = JSON.parse(readFileSync(brandsPath(path), "utf8"));
    const parsed = parseBrandsFile(raw);
    if (parsed.status === "ok") return { file: parsed.value, warning: null };
    const v1 = brandsFileV1Schema.safeParse(raw);
    if (v1.success) {
      const upgraded = parseBrandsFile(upgradeFromV1(v1.data, hints));
      if (upgraded.status === "ok") return { file: upgraded.value, warning: null };
    }
  } catch {
    // 檔案不見或不是 JSON:下面一起當成第一次跑
  }
  return {
    file: { schemaVersion: BRANDS_SCHEMA_VERSION, generatedAt: EMPTY_GENERATED_AT, brands: [] },
    warning: FIRST_RUN_WARNING,
  };
}

/** 寫資料檔:整份驗證過才寫;不過就不動原檔、回錯誤(訊息指出哪個品牌哪個欄位) */
export function writeBrandsFile(file: unknown, path?: string): Result<null, "INVALID_BRANDS_FILE" | "WRITE_FAILED"> {
  const parsed = parseBrandsFile(file);
  if (parsed.status === "error") return parsed;
  try {
    writeJsonAtomic(brandsPath(path), parsed.value);
  } catch (error) {
    return { status: "error", error: { code: "WRITE_FAILED", message: error instanceof Error ? error.message : String(error) } };
  }
  return { status: "ok", value: null };
}

/** 讀座標快取;不見或壞掉回空物件 */
export function readGeocodeCache(path?: string): GeocodeCache {
  try {
    const parsed = geocodeCacheSchema.safeParse(JSON.parse(readFileSync(cachePath(path), "utf8")));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

export function writeGeocodeCache(cache: GeocodeCache, path?: string): void {
  writeJsonAtomic(cachePath(path), cache);
}
