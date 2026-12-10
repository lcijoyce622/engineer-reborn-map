// 職業和資金門檻的 id 由品牌領域定義(lib/brands/constants.ts);主題只負責給人看的名稱、圖示、顏色。
import type { IndustryId, MoneyTier } from "@/lib/brands/constants";

export type { IndustryId, MoneyTier };
export { INDUSTRY_IDS, MONEY_TIER_IDS } from "@/lib/brands/constants";

export type ThemeCopy = {
  intro: { label: string; title: string; body: string; accept: string; skip: string };
  loading: readonly string[];
  empty: { body: string; action: string };
  mapError: { body: string; toList: string; retry: string };
  notFound: { body: string; action: string };
  offline: { body: string };
  /** 共用元件按鈕的無障礙名稱 */
  ui: { close: string; expand: string; collapse: string };
  /** 外框:頂欄、手機分頁、頁尾 */
  shell: {
    siteName: string;
    siteNameShort: string;
    navLabel: string;
    tabsLabel: string;
    navMap: string;
    navList: string;
    navAbout: string;
    aboutLink: string;
    dataUpdated: string;
    replayIntro: string;
    osmCredit: string;
    sourceCode: string;
  };
  /** 關於與免責聲明頁 */
  about: {
    pageTitle: string;
    title: string;
    whatTitle: string;
    whatBody: string;
    dataTitle: string;
    dataBody: string;
    disclaimerTitle: string;
    disclaimer: string;
    sourcesTitle: string;
    sourceBrand: string;
    sourceGov: string;
    sourceGovLink: string;
    sourceOsm: string;
  };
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
