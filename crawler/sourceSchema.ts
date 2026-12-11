/** 品牌名單的格式驗證:欄位規則直接取品牌資料格式的同名欄位,兩邊不會各寫一套(docs/tech-v1.md「共用接口」)。 */
import { z } from "zod";
import { FEE_NOTE_STATUSES } from "@/lib/brands/constants";
import { brandLocationSchema, brandSchema } from "@/lib/brands/schema";
import type { BrandAdapter, FeeAdapter } from "./types";
import { isSameSite } from "./urls";

export const brandSourceSchema = z.strictObject({
  id: brandSchema.shape.id,
  name: brandSchema.shape.name,
  industry: brandSchema.shape.industry,
  franchiseUrl: brandSchema.shape.franchiseUrl,
  taxId: brandSchema.shape.company.shape.taxId,
  // 轉座標不準或被擋時手動填;null = 交給爬蟲用公司資料轉座標
  hqOverride: brandLocationSchema.pick({ address: true, lat: true, lng: true }).nullable(),
  // 解析規則:一個品牌一個,放 crawler/adapters/<品牌 id>.ts
  adapter: z.custom<BrandAdapter>((value) => typeof value === "function", { error: "要有解析規則" }),
  // 費用頁:同一個官網上寫金額或洽詢說明的另一頁;一頁一個只讀費用的解析規則(放 crawler/feePages/)
  feePages: z
    .array(
      z.strictObject({
        url: brandSchema.shape.franchiseUrl,
        adapter: z.custom<FeeAdapter>((value) => typeof value === "function", { error: "費用頁要有解析規則" }),
      }),
    )
    .default([]),
  // 人工確認過的費用狀態:imageOnly 金額只在圖片或 PDF、notMentioned 官網沒提費用;null = 沒標
  feeHint: z.enum(FEE_NOTE_STATUSES).extract(["imageOnly", "notMentioned"]).nullable().default(null),
});

export const brandSourcesSchema = z.array(brandSourceSchema).superRefine((sources, ctx) => {
  // id 會變成網址 /brands/<id>;同一個加盟頁出現兩次代表同一品牌被收了兩次
  const ids = new Set<string>();
  const urls = new Set<string>();
  sources.forEach((source, index) => {
    if (ids.has(source.id)) {
      ctx.addIssue({ code: "custom", path: [index, "id"], message: `品牌 id 重複:${source.id}` });
    }
    if (urls.has(source.franchiseUrl)) {
      ctx.addIssue({ code: "custom", path: [index, "franchiseUrl"], message: `加盟頁網址重複:${source.franchiseUrl}` });
    }
    ids.add(source.id);
    urls.add(source.franchiseUrl);
    source.feePages.forEach((page, pageIndex) => {
      if (!isSameSite(new URL(page.url).hostname, new URL(source.franchiseUrl).hostname)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "feePages", pageIndex, "url"],
          message: `費用頁要跟加盟頁同一個網站:${page.url}`,
        });
      }
    });
  });
});

export type BrandSource = z.infer<typeof brandSourceSchema>;
/** 名單檔寫的格式:feePages、feeHint 可以省略(驗證時補預設值) */
export type BrandSourceInput = z.input<typeof brandSourceSchema>;
