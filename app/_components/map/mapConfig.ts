import { theme } from "@/theme";
import { EXTERNAL_LINKS } from "../links";

/** OpenStreetMap 官方圖磚(docs/tech-v1.md 決策紀錄:流量變大時改用有免費額度的圖磚服務) */
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

/** 地圖右下角的來源標示;兩個值都是站內常數,不含爬來的資料 */
export const TILE_ATTRIBUTION = `<a href="${EXTERNAL_LINKS.osmCopyright}" target="_blank" rel="noopener noreferrer">${theme.copy.shell.osmCredit}</a>`;

/** 開場視野:台灣本島 */
export const TAIWAN_BOUNDS: [[number, number], [number, number]] = [
  [21.85, 119.95],
  [25.35, 122.05],
];

export const MAP_MAX_ZOOM = 18;

/** 合併點的品牌數到這個數字以上就戴皇冠 */
export const CROWN_MIN_COUNT = 10;
