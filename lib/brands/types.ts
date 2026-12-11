/** 品牌領域的型別:資料格式由 schema.ts 的 zod schema 推出,爬蟲和網站共用(docs/tech-v1.md「共用接口」)。 */
import type { z } from "zod";
import type { IndustryId, MoneyTier } from "./constants";
import type { brandLocationSchema, brandSchema, brandsFileSchema, moneySchema, moneyValueSchema } from "./schema";

export type { BrandSort, CrawlErrorCode, FeeKey, FeeNoteStatus, FeeSourceKind, IndustryId, MoneyTier } from "./constants";

export type Money = z.infer<typeof moneySchema>;
/** 金額本身,不含來源(解析規則回這個,爬蟲合併時再補來源) */
export type MoneyValue = z.infer<typeof moneyValueSchema>;
export type BrandLocation = z.infer<typeof brandLocationSchema>;
export type Brand = z.infer<typeof brandSchema>;
export type BrandsFile = z.infer<typeof brandsFileSchema>;

/** 共用結果格式(docs/architecture.md「共用的寫法」) */
export type Result<T, C extends string> =
  | { status: "ok"; value: T }
  | { status: "error"; error: { code: C; message: string } };

/** 篩選條件;每一項空的就是不篩 */
export type BrandFilter = { industries: IndustryId[]; tiers: MoneyTier[]; query: string };
