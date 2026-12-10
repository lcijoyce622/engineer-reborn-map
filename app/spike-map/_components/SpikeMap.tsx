"use client";

import dynamic from "next/dynamic";

// Leaflet 會直接讀 window,只能在瀏覽器載入;打包時不產生地圖內容。
const SpikeMapClient = dynamic(() => import("./SpikeMapClient"), {
  ssr: false,
  loading: () => <p>地圖載入中</p>,
});

export default function SpikeMap() {
  return <SpikeMapClient />;
}
