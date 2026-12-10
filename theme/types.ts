// 職業和資金門檻的 id 跟 docs/tech-v1.md「共用接口」一致。
// T-003(品牌資料格式)合併後改從 lib/brands/constants.ts 引用,這裡不再自己定義。
export type IndustryId =
  | "drink"
  | "fried"
  | "fastFood"
  | "convenience"
  | "eggCake"
  | "duckHead"
  | "fruit"
  | "breakfast"
  | "coffee"
  | "laundry";

export type MoneyTier = "severance" | "savings" | "pension" | "richDad" | "secret";

export const INDUSTRY_IDS: readonly IndustryId[] = [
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
];

export const MONEY_TIERS: readonly MoneyTier[] = ["severance", "savings", "pension", "richDad", "secret"];

export type ThemeCopy = {
  intro: { label: string; title: string; body: string; accept: string; skip: string };
  loading: readonly string[];
  empty: { body: string; action: string };
  mapError: { body: string; toList: string; retry: string };
  notFound: { body: string; action: string };
  offline: { body: string };
  /** 共用元件按鈕的無障礙名稱 */
  ui: { close: string; expand: string; collapse: string };
};

/** 一個職業或一級門檻的素材:名稱、圖示路徑、顏色變數名(實心、下緣) */
export type ColoredAsset = { label: string; icon: string; colorVar: string; edgeVar: string };

export type UiAssetName = "starFace" | "star" | "medallion" | "crown" | "coin" | "sparkle" | "swords" | "moneyBag";

export type ThemeAssets = {
  jobs: Record<IndustryId, ColoredAsset>;
  tiers: Record<MoneyTier, ColoredAsset>;
  ui: Record<UiAssetName, string>;
  hero: string;
  logo: string;
};

export type Theme = { copy: ThemeCopy; assets: ThemeAssets };
