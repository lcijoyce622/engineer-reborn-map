import L from "leaflet";
import type { IndustryId } from "@/lib/brands/types";
import { theme } from "@/theme";
import { CROWN_MIN_COUNT } from "./mapConfig";

// 圖示的 HTML 字串只放主題素材(職業 id 對到的圖和顏色變數)和數字,不放品牌名這類爬來的文字。
// 職業圖示用背景圖:載不到只剩色塊,不會出現破圖。

const pinIcons = new Map<IndustryId, L.DivIcon>();

/** 品牌點:職業色水滴,裡面放職業圖示;同一職業只建一次 */
export function brandPinIcon(industry: IndustryId): L.DivIcon {
  const cached = pinIcons.get(industry);
  if (cached) return cached;
  const job = theme.assets.jobs[industry];
  const icon = L.divIcon({
    className: "map-pin-icon",
    html: `<span class="map-pin" style="--pin:var(${job.colorVar});--pin-edge:var(${job.edgeVar})"><span class="map-pin-face" style="background-image:url('${job.icon}')"></span></span>`,
    iconSize: [44, 44],
    iconAnchor: [22, 52],
    popupAnchor: [0, -52],
  });
  pinIcons.set(industry, icon);
  return icon;
}

/** 合併點:紅色圓加品牌數,數量夠多戴皇冠 */
export function clusterIcon(cluster: { getChildCount(): number }): L.DivIcon {
  const count = cluster.getChildCount();
  const crown = count >= CROWN_MIN_COUNT ? `<span class="map-cluster-crown" style="background-image:url('${theme.assets.ui.crown}')"></span>` : "";
  return L.divIcon({
    className: "map-cluster-icon",
    html: `<span class="map-cluster">${crown}<span class="map-cluster-count">${count}</span></span>`,
    iconSize: [50, 50],
    iconAnchor: [25, 25],
  });
}
