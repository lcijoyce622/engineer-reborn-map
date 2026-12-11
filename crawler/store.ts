/** 讀寫資料檔和座標快取:讀上次資料壞掉就當第一次跑;寫檔前整份再驗一次,先寫暫存檔再改名。 */
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BRANDS_FILE_PATH, GEOCODE_CACHE_PATH } from "./config";
import { geocodeCacheSchema } from "./geocode";
import type { GeocodeCache } from "./geocode";
import { BRANDS_SCHEMA_VERSION } from "@/lib/brands/constants";
import { parseBrandsFile } from "@/lib/brands/schema";
import type { BrandsFile, Result } from "@/lib/brands/types";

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

/** 讀上次的資料;不見、不是 JSON、格式不對都不丟錯,當成第一次跑並附一行提醒 */
export function readPrevious(path?: string): { file: BrandsFile; warning: string | null } {
  try {
    const parsed = parseBrandsFile(JSON.parse(readFileSync(brandsPath(path), "utf8")));
    if (parsed.status === "ok") return { file: parsed.value, warning: null };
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
