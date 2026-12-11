/** 品牌資料檔的格式驗證:爬蟲寫檔前、網站打包時都用這份(docs/tech-v1.md「共用接口」「安全」)。 */
import { z } from "zod";
import {
  BRAND_ID_PATTERN,
  BRANDS_SCHEMA_VERSION,
  CRAWL_ERROR_CODES,
  FEE_NOTE_STATUSES,
  FEE_SOURCE_KINDS,
  INDUSTRY_IDS,
  MONEY_PERIODS,
  TAX_ID_PATTERN,
} from "./constants";
import type { BrandsFile, Result } from "./types";

// 網址欄位只收 https,擋掉 javascript:、http: 這類
const httpsUrl = z.url({ protocol: /^https$/, error: "只收 https 網址" });
const isoDateTime = z.iso.datetime({ offset: true });
const nonNegativeInt = z.number().int().nonnegative();
const nonEmpty = z.string().trim().min(1);

const MIN_GT_MAX_MESSAGE = "最小值不能大於最大值";

/** min、max 都有值時,min 不能大於 max */
function refineMinMax(range: { min: number | null; max: number | null }, ctx: z.RefinementCtx) {
  if (range.min !== null && range.max !== null && range.min > range.max) {
    ctx.addIssue({ code: "custom", path: ["max"], message: MIN_GT_MAX_MESSAGE });
  }
}

const moneyFields = {
  raw: z.string(),
  min: nonNegativeInt.nullable(),
  max: nonNegativeInt.nullable(),
  period: z.enum(MONEY_PERIODS),
};

/** 金額本身(不含來源):解析規則和金額整理用 */
export const moneyValueSchema = z.strictObject(moneyFields).superRefine(refineMinMax);

/** 費用來源:哪裡寫的、原頁網址、抓取時間 */
export const feeSourceSchema = z.strictObject({
  kind: z.enum(FEE_SOURCE_KINDS),
  name: nonEmpty,
  url: httpsUrl,
  fetchedAt: isoDateTime,
});

/** 資料檔裡的金額:一定帶來源 */
export const moneySchema = z.strictObject({ ...moneyFields, source: feeSourceSchema }).superRefine(refineMinMax);

/** 費用說明;要洽詢的一定附官網原文 */
export const feeNoteSchema = z
  .strictObject({
    status: z.enum(FEE_NOTE_STATUSES),
    text: nonEmpty.nullable(),
    url: httpsUrl,
  })
  .superRefine((note, ctx) => {
    if (note.status === "contact" && note.text === null) {
      ctx.addIssue({ code: "custom", path: ["text"], message: "要洽詢的費用說明要附官網原文" });
    }
  });

export const brandLocationSchema = z.strictObject({
  kind: z.literal("hq"),
  address: nonEmpty,
  city: nonEmpty,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const freshnessSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("fresh") }),
  z.strictObject({ status: z.literal("stale"), since: isoDateTime, reason: z.enum(CRAWL_ERROR_CODES) }),
]);

export const brandSchema = z.strictObject({
  id: z.string().regex(BRAND_ID_PATTERN, "只能用英文小寫、數字、-"),
  name: nonEmpty,
  industry: z.enum(INDUSTRY_IDS),
  company: z.strictObject({
    name: nonEmpty,
    taxId: z.string().regex(TAX_ID_PATTERN, "統一編號要 8 碼數字").nullable(),
  }),
  franchiseUrl: httpsUrl,
  locations: z.array(brandLocationSchema).min(1, "至少要有一個地點"),
  fees: z.strictObject({
    franchiseFee: moneySchema.optional(),
    deposit: moneySchema.optional(),
    royalty: moneySchema.optional(),
    fitout: moneySchema.optional(),
    totalInvestment: moneySchema.optional(),
  }),
  storeCount: z.strictObject({
    direct: nonNegativeInt.nullable(),
    franchise: nonNegativeInt.nullable(),
  }),
  areaPing: z
    .strictObject({
      min: z.number().nonnegative().nullable(),
      max: z.number().nonnegative().nullable(),
    })
    .superRefine(refineMinMax)
    .nullable(),
  briefings: z.array(
    z.strictObject({
      date: z.union([z.iso.date(), isoDateTime]),
      place: nonEmpty,
      url: httpsUrl.nullable(),
    }),
  ),
  contacts: z.strictObject({
    phone: nonEmpty.nullable(),
    line: httpsUrl.nullable(),
    email: z.email().nullable(),
    formUrl: httpsUrl.nullable(),
  }),
  source: z.strictObject({ url: httpsUrl, fetchedAt: isoDateTime }),
  freshness: freshnessSchema,
  feeNote: feeNoteSchema,
});

export const brandsFileSchema = z
  .strictObject({
    schemaVersion: z.literal(BRANDS_SCHEMA_VERSION),
    generatedAt: isoDateTime,
    brands: z.array(brandSchema),
  })
  .superRefine((file, ctx) => {
    // id 是網址 /brands/<id>,重複會產生同一個網址的兩頁
    const seen = new Set<string>();
    file.brands.forEach((brand, index) => {
      if (seen.has(brand.id)) {
        ctx.addIssue({ code: "custom", path: ["brands", index, "id"], message: `品牌 id 重複:${brand.id}` });
      }
      seen.add(brand.id);
    });
  });

function formatPath(path: readonly PropertyKey[]): string {
  return path
    .map((key, i) => (typeof key === "number" ? `[${key}]` : `${i === 0 ? "" : "."}${String(key)}`))
    .join("");
}

/** 讀出原始資料裡第 index 個品牌的 id;讀不到回「不明」 */
function brandIdAt(input: unknown, index: number): string {
  if (typeof input !== "object" || input === null || !("brands" in input) || !Array.isArray(input.brands)) {
    return "不明";
  }
  const brand: unknown = input.brands[index];
  if (typeof brand === "object" && brand !== null && "id" in brand && typeof brand.id === "string") {
    return brand.id;
  }
  return "不明";
}

/** 一個問題一行:哪個品牌、哪個欄位、錯在哪 */
function formatIssue(issue: z.core.$ZodIssue, input: unknown): string {
  const [first, index, ...rest] = issue.path;
  if (first === "brands" && typeof index === "number") {
    const field = rest.length > 0 ? `.${formatPath(rest)}` : "";
    return `- brands[${index}](id: ${brandIdAt(input, index)})${field}:${issue.message}`;
  }
  const where = issue.path.length > 0 ? formatPath(issue.path) : "(整份)";
  return `- ${where}:${issue.message}`;
}

/** 驗證整份品牌資料檔;錯誤訊息每個問題一行,寫出哪個品牌哪個欄位 */
export function parseBrandsFile(input: unknown): Result<BrandsFile, "INVALID_BRANDS_FILE"> {
  // 只在這次解析套用繁中錯誤訊息,不改 zod 的全域設定
  const parsed = brandsFileSchema.safeParse(input, { error: z.locales.zhTW().localeError });
  if (parsed.success) {
    return { status: "ok", value: parsed.data };
  }
  const message = parsed.error.issues.map((issue) => formatIssue(issue, input)).join("\n");
  return { status: "error", error: { code: "INVALID_BRANDS_FILE", message } };
}
