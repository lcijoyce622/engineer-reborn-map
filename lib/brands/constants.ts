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
] as const;
export type IndustryId = (typeof INDUSTRY_IDS)[number];

export type IndustryInfo = {
  id: IndustryId;
  /** 產業名,例如「飲料」 */
  name: string;
  /** 轉生職業名,例如「珍奶鍊金術師」 */
  jobName: string;
  /** 職業圖示的 key;圖示檔用職業 id 命名 */
  iconKey: IndustryId;
};

export const INDUSTRIES: Record<IndustryId, IndustryInfo> = {
  drink: { id: "drink", name: "飲料", jobName: "珍奶鍊金術師", iconKey: "drink" },
  fried: { id: "fried", name: "炸物", jobName: "炸物狂戰士", iconKey: "fried" },
  fastFood: { id: "fastFood", name: "速食", jobName: "漢堡聖騎士", iconKey: "fastFood" },
  convenience: { id: "convenience", name: "超商", jobName: "二十四小時守門人", iconKey: "convenience" },
  eggCake: { id: "eggCake", name: "雞蛋糕", jobName: "模具鑄造師", iconKey: "eggCake" },
  duckHead: { id: "duckHead", name: "東山鴨頭", jobName: "滷炸雙修道士", iconKey: "duckHead" },
  fruit: { id: "fruit", name: "芭樂", jobName: "果實德魯伊", iconKey: "fruit" },
  breakfast: { id: "breakfast", name: "早餐", jobName: "晨曦召喚師", iconKey: "breakfast" },
  coffee: { id: "coffee", name: "咖啡", jobName: "手沖吟遊詩人", iconKey: "coffee" },
  laundry: { id: "laundry", name: "自助洗衣", jobName: "無人值守魔導士", iconKey: "laundry" },
};

/** 由低到高;判斷時從高往低找第一個符合的門檻 */
export const MONEY_TIER_IDS = ["severance", "savings", "pension", "richDad", "secret"] as const;
export type MoneyTier = (typeof MONEY_TIER_IDS)[number];

export type MoneyTierInfo = {
  id: MoneyTier;
  name: string;
  /** 總投資最小值達到這個金額(新台幣元,含)就算這一級;null = 總投資未公開 */
  minAmount: number | null;
};

export const MONEY_TIERS: Record<MoneyTier, MoneyTierInfo> = {
  severance: { id: "severance", name: "遣散費就夠", minAmount: 0 },
  savings: { id: "savings", name: "要動到存款", minAmount: 500_000 },
  pension: { id: "pension", name: "要動到退休金", minAmount: 1_500_000 },
  richDad: { id: "richDad", name: "需要富爸爸天賦", minAmount: 3_000_000 },
  secret: { id: "secret", name: "大人的祕密", minAmount: null },
};

export const FEE_KEYS = ["franchiseFee", "deposit", "royalty", "fitout", "totalInvestment"] as const;
export type FeeKey = (typeof FEE_KEYS)[number];

export const MONEY_PERIODS = ["once", "monthly"] as const;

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

export const BRANDS_SCHEMA_VERSION = 1;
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

/** 數量沒公開時顯示的文字 */
export const EMPTY_VALUE_TEXT = "—";
