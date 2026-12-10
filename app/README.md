# app

畫面層(對照 `docs/architecture.md`「畫面」):Next.js App Router 的頁面和版面。

## 檔案

- `layout.tsx`:根版面,`<html lang="zh-Hant">`、網站標題和描述。
- `page.tsx`:暫時首頁,只顯示網站名稱和「轉生準備中」;打包時呼叫一次 `loadBrands()`,資料檔不見或格式不對會讓打包失敗。
- `spike-map/page.tsx`:試做地圖頁(`/spike-map/`),驗證 Leaflet 和點合併在靜態輸出可用;之後由地圖頁取代,整個資料夾刪掉。
- `spike-map/_components/SpikeMap.tsx`:關掉伺服器端產生,地圖只在瀏覽器載入。
- `spike-map/_components/SpikeMapClient.tsx`:Leaflet 地圖、3 個試做點和點合併;自己引入 Leaflet 和點合併套件的樣式,點的圖示用 `L.divIcon`(預設圖檔打包後路徑會跑掉)。

## 對外的接口

沒有。頁面由 Next 依資料夾路徑載入,別處不引用 `app/` 內的檔案。

## 改的時候注意

- 網站是靜態輸出(`next.config.ts` 的 `output: "export"`):不能用需要伺服器的功能(API route、動態轉址)。
- lint 擋 `app/` 引用爬蟲(別名和相對路徑都擋)和 `node:fs`(`eslint.config.mjs`、`docs/architecture.md`)。
- 地圖程式和 Leaflet 樣式只在地圖頁引入,不進首頁;改完跑 `npm run test:e2e`。
