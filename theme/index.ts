// 主題素材唯一的入口:頁面只從這裡拿文案和圖片(lint 擋直接引用 theme/default)。
// 之後要換主題(W-004)時,在這裡換掉 default。
import { assets } from "./default/assets";
import { copy } from "./default/copy";
import type { Theme } from "./types";

export const theme: Theme = { copy, assets };

export { INDUSTRY_IDS, MONEY_TIER_IDS } from "./types";
export type { ColoredAsset, IndustryId, MoneyTier, Theme, ThemeAssets, ThemeCopy, UiAssetName } from "./types";
