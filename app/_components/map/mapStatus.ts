/** 圖磚的載入狀態(docs/tech-v1.md「狀態 網站,地圖」);只決定要不要顯示「載入失敗」,畫面上的「載入中」只看地圖程式載好沒 */
export type MapStatus = "loading" | "ready" | "failed";

/** tileload:有一張圖磚載入成功;settled:畫面上這一輪圖磚都結束了(成功或失敗) */
export type MapTileEvent = { type: "tileload" } | { type: "settled"; loadedCount: number };

/** 第一張圖磚成功就算 ready;一輪結束一張都沒成功才算 failed;ready、failed 之後不再變 */
export function nextMapStatus(status: MapStatus, event: MapTileEvent): MapStatus {
  if (status !== "loading") return status;
  if (event.type === "tileload") return "ready";
  return event.loadedCount === 0 ? "failed" : "ready";
}
