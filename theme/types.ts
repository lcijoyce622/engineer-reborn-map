// 職業和資金門檻的 id 由品牌領域定義(lib/brands/constants.ts);主題只負責給人看的名稱、圖示、顏色。
import type { IndustryId, MoneyTier } from "@/lib/brands/constants";

export type { IndustryId, MoneyTier };
export { INDUSTRY_IDS, MONEY_TIER_IDS } from "@/lib/brands/constants";

export type ThemeCopy = {
  intro: { label: string; title: string; body: string; accept: string; skip: string };
  loading: readonly string[];
  empty: { body: string; action: string };
  mapError: { body: string; toList: string; retry: string };
  /** 地圖頁 */
  map: { regionLabel: string; viewDetail: string; toList: string; errorTitle: string };
  notFound: { title: string; pageTitle: string; body: string; action: string };
  /** 頁尾小字彩蛋,每次隨機一句 */
  easterEggs: readonly string[];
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
  /** 篩選條件(清單頁側欄、手機篩選整頁) */
  filters: {
    label: string;
    jobsTitle: string;
    tiersTitle: string;
    count: string;
    clear: string;
    open: string;
    openWithCount: string;
    dialogTitle: string;
    reset: string;
    apply: string;
  };
  /** 清單頁 */
  list: {
    pageTitle: string;
    heading: string;
    searchLabel: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortTotalInvestmentAsc: string;
    sortFranchiseFeeAsc: string;
    sortStoreCountDesc: string;
    sortFetchedAtDesc: string;
    colName: string;
    colJob: string;
    colTier: string;
    colFranchiseFee: string;
    colTotalInvestment: string;
    colStoreCount: string;
    colCity: string;
    cardFranchiseFee: string;
    stale: string;
  };
  /** 品牌詳細面板 */
  brand: {
    staleNotice: string;
    totalInvestment: string;
    feesTitle: string;
    infoTitle: string;
    contactTitle: string;
    franchiseFee: string;
    deposit: string;
    royalty: string;
    fitout: string;
    area: string;
    rawText: string;
    storeCount: string;
    address: string;
    company: string;
    taxId: string;
    briefing: string;
    briefingText: string;
    franchiseLink: string;
    phone: string;
    line: string;
    email: string;
    source: string;
    fetchedAt: string;
    /** 每個費用列的來源連結,{name} = 官網或平台名 */
    feeSource: string;
    /** 沒有金額時的費用說明,{text} = 官網原文 */
    feeNoteContact: string;
    feeNoteImageOnly: string;
    feeNoteNotMentioned: string;
    feeNoteLink: string;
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
