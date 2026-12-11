/** 爬蟲內部的型別:解析規則、每個品牌的結果、可以換成假的依賴(docs/tech-v1.md「共用接口」)。 */
import type { Brand, CrawlErrorCode, FeeKey, MoneyValue, Result } from "@/lib/brands/types";

/** 解析規則只回官網上才有的欄位;連結欄位放頁面上的原始 href,由 run.ts 統一檢查網域 */
export type AdapterOutput = Pick<Brand, "storeCount" | "areaPing" | "briefings" | "contacts"> & {
  /** 金額不含來源;爬蟲合併時統一補上(crawler/fees.ts) */
  fees: AdapterFees;
  hqAddress: string | null;
  companyName: string | null;
  /** 官網寫明費用要洽詢的原文;沒寫視同 null */
  feeNoteText?: string | null;
};

/** 解析規則回的費用:每項是不含來源的金額 */
export type AdapterFees = Partial<Record<FeeKey, MoneyValue>>;

/** 解析時用得到的背景:這次抓取的時間(官網日期沒寫年份時用來判斷是哪一年) */
export type AdapterContext = { fetchedAt: Date };

/** 一個品牌一個解析規則:把加盟頁的 HTML 轉成品牌欄位 */
export type BrandAdapter = (html: string, context: AdapterContext) => Result<AdapterOutput, "PARSE_FAILED">;

/** 費用頁的解析規則:只讀官網另一頁上的費用和洽詢原文 */
export type FeePageOutput = { fees: AdapterFees; feeNoteText: string | null };
export type FeeAdapter = (html: string, context: AdapterContext) => Result<FeePageOutput, "PARSE_FAILED">;

/** 抓到的頁面:解碼後的 HTML 和最後(跟完轉址)的網址 */
export type FetchedPage = { html: string; finalUrl: string };

/** 政府公司登記資料裡用得到的兩個欄位 */
export type CompanyInfo = { name: string; address: string };

export type LatLng = { lat: number; lng: number };

/** 一個費用頁這次為什麼沒讀到 */
export type FeePageFailure = { url: string; code: CrawlErrorCode; message: string };

/** 一個品牌這次跑的結果;失敗的不帶 brand */
export type BrandOutcome =
  | {
      id: string;
      status: "done";
      brand: Brand;
      droppedLinks: string[];
      /** 這次抓失敗的費用頁(那頁的費用沿用上次) */
      feePageFailures: FeePageFailure[];
      /** 費用說明是猜的(沒數字、沒洽詢原文、名單沒標、上次也沒有):摘要列出待人確認 */
      feeNoteUnconfirmed: boolean;
    }
  | { id: string; status: "failed"; code: CrawlErrorCode; message: string; droppedLinks: string[] };

/** 爬蟲用到的外部動作;測試換成假的 */
export type CrawlDeps = {
  fetchPage(url: string): Promise<Result<FetchedPage, CrawlErrorCode>>;
  lookupCompany(taxId: string): Promise<CompanyInfo | null>;
  geocode(address: string): Promise<Result<LatLng, "GEOCODE_FAILED">>;
  now(): Date;
};
