/** 品牌領域的常數:產業、資金門檻、費用項目、排序、錯誤代碼、顯示文字(docs/tech-v1.md「領域」「常數與設定」)。 */

export const INDUSTRY_IDS = [
  "drink",
  "fried",
  "fastFood",
  "convenience",
  "eggCake",
  "duckHead",
  "fruit",
  "breakfast",
  "coffee",
  "laundry",
  "braised",
  "bento",
  "noodles",
  "dessert",
  "hotpot",
  "education",
  "beauty",
  "fitness",
] as const;
export type IndustryId = (typeof INDUSTRY_IDS)[number];

export type IndustryInfo = {
  id: IndustryId;
  /** 產業名,例如「飲料」;轉生職業名、圖示、顏色是給人看的,在主題素材 theme/ */
  name: string;
};

export const INDUSTRIES: Record<IndustryId, IndustryInfo> = {
  drink: { id: "drink", name: "飲料" },
  fried: { id: "fried", name: "炸物" },
  fastFood: { id: "fastFood", name: "速食" },
  convenience: { id: "convenience", name: "超商" },
  eggCake: { id: "eggCake", name: "雞蛋糕" },
  duckHead: { id: "duckHead", name: "東山鴨頭" },
  fruit: { id: "fruit", name: "芭樂" },
  breakfast: { id: "breakfast", name: "早餐" },
  coffee: { id: "coffee", name: "咖啡" },
  laundry: { id: "laundry", name: "自助洗衣" },
  braised: { id: "braised", name: "滷味" },
  bento: { id: "bento", name: "便當自助餐" },
  noodles: { id: "noodles", name: "麵食" },
  dessert: { id: "dessert", name: "甜點烘焙" },
  hotpot: { id: "hotpot", name: "火鍋" },
  education: { id: "education", name: "補習教育" },
  beauty: { id: "beauty", name: "美容美髮" },
  fitness: { id: "fitness", name: "健身" },
};

/** 由低到高;判斷時從高往低找第一個符合的門檻。門檻名稱(例如「遣散費就夠」)在主題素材 theme/ */
export const MONEY_TIER_IDS = ["severance", "savings", "pension", "richDad", "secret"] as const;
export type MoneyTier = (typeof MONEY_TIER_IDS)[number];

export type MoneyTierInfo = {
  id: MoneyTier;
  /** 總投資最小值達到這個金額(新台幣元,含)就算這一級;null = 總投資未公開 */
  minAmount: number | null;
};

export const MONEY_TIERS: Record<MoneyTier, MoneyTierInfo> = {
  severance: { id: "severance", minAmount: 0 },
  savings: { id: "savings", minAmount: 500_000 },
  pension: { id: "pension", minAmount: 1_500_000 },
  richDad: { id: "richDad", minAmount: 3_000_000 },
  secret: { id: "secret", minAmount: null },
};

export const FEE_KEYS = ["franchiseFee", "deposit", "royalty", "fitout", "totalInvestment"] as const;
export type FeeKey = (typeof FEE_KEYS)[number];

export const MONEY_PERIODS = ["once", "monthly"] as const;

/** 費用從哪裡來:official 官網(加盟頁或同官網的費用頁)、platform 加盟媒合平台(保留,目前沒收) */
export const FEE_SOURCE_KINDS = ["official", "platform"] as const;
export type FeeSourceKind = (typeof FEE_SOURCE_KINDS)[number];

/** 費用說明:listed 有金額、contact 官網寫明要洽詢、imageOnly 金額只在圖片或 PDF、notMentioned 官網沒提費用 */
export const FEE_NOTE_STATUSES = ["listed", "contact", "imageOnly", "notMentioned"] as const;
export type FeeNoteStatus = (typeof FEE_NOTE_STATUSES)[number];

/** 爬蟲的錯誤代碼;品牌的 stale 原因會用到,所以定義在品牌領域 */
export const CRAWL_ERROR_CODES = [
  "ROBOTS_DISALLOWED",
  "HTTP_BLOCKED",
  "HTTP_FAILED",
  "REDIRECTED_OFFSITE",
  "NOT_HTML",
  "TOO_LARGE",
  "TIMEOUT",
  "PARSE_FAILED",
  "GEOCODE_FAILED",
  "INVALID_RECORD",
] as const;
export type CrawlErrorCode = (typeof CRAWL_ERROR_CODES)[number];

export const BRAND_SORTS = ["totalInvestmentAsc", "franchiseFeeAsc", "storeCountDesc", "fetchedAtDesc"] as const;
export type BrandSort = (typeof BRAND_SORTS)[number];

export const BRANDS_SCHEMA_VERSION = 2;
export const YUAN_PER_WAN = 10_000;

/** 品牌 id 會變成網址 /brands/<id>,只能用英文小寫、數字、- */
export const BRAND_ID_PATTERN = /^[a-z0-9-]+$/;
/** 統一編號 8 碼數字 */
export const TAX_ID_PATTERN = /^\d{8}$/;

export const MONEY_TEXT = {
  unknown: "未公開",
  from: "起",
  upTo: "最高",
  monthly: "每月",
  wan: "萬",
  yuan: "元",
  rangeSeparator: "–",
} as const;

/** 搜尋字上限(單:規格檢查「輸入」) */
export const MAX_QUERY_LENGTH = 30;
export const DEFAULT_BRAND_SORT: BrandSort = "totalInvestmentAsc";
export const STORE_TEXT = { direct: "直營", franchise: "加盟", separator: "／" } as const;
/** 同一行裡兩段資訊的分隔,例如「公司名 · 統一編號」「縣市 · 加盟金」 */
export const META_SEPARATOR = " · ";

export const AREA_TEXT = { ping: "坪" } as const;

/** 數量沒公開時顯示的文字 */
export const EMPTY_VALUE_TEXT = "—";

/** 畫面上的日期一律用台灣時間 */
export const DISPLAY_TIME_ZONE = "Asia/Taipei";
