# app

畫面層(對照 `docs/architecture.md`「畫面」):Next.js App Router 的頁面和版面。

## 檔案

- `layout.tsx`:根版面,`<html lang="zh-Hant">`、網站標題和描述;引入 `globals.css`;套上外框(頂欄、頁尾、手機底部分頁),打包時讀一次資料更新日期。
- `globals.css`:全部設計 token(顏色、字、圓角、陰影、動態)和全域樣式(焦點框、減少動態);用法見 `docs/design.md`。
- `styles/effects.css`:亮面按鈕、提示框外框、進場動畫這類特效 utility,由 `globals.css` 匯入。
- `design/page.tsx`:設計範例頁(`/design/`),列出所有 token 和元件狀態;上線後保留。
- `design/_components/`:範例頁的各區塊;`tokens.ts` 是要展示的 token 清單和對比檢查組合(e2e 也讀它)。
- `about/page.tsx`:關於與免責聲明頁(`/about/`),文字取自 `theme.copy.about`。
- `list/page.tsx`:清單頁(`/list/`),打包時讀品牌資料交給 `ListView`;標題取自 `theme.copy.list`。
- `_components/shell/`:外框的頂欄、頁籤、手機底部分頁、頁尾、重看開場按鈕。
- `_components/filters/`:篩選(網址 ↔ 條件、篩選按鈕、手機篩選整頁),地圖頁共用。
- `_components/list/`:清單頁的畫面(電腦表格、手機卡片、工具列、空結果)。
- `_components/brand/`:品牌詳細面板和 `?brand=` 開關,地圖頁共用。
- `_components/fillCopy.ts`:把文案裡的 `{名稱}` 換成值。
- `_components/intro/`:開場的瀏覽器紀錄(目前只有清掉「看過」)。
- `_components/links.ts`:站內網址(`ROUTES`)、外部連結(`EXTERNAL_LINKS`)、文字連結樣式(`TEXT_LINK_CLASS`)。
- `page.tsx`:暫時首頁,只顯示網站名稱和「轉生準備中」;打包時呼叫一次 `loadBrands()`,資料檔不見或格式不對會讓打包失敗。
- `spike-map/page.tsx`:試做地圖頁(`/spike-map/`),驗證 Leaflet 和點合併在靜態輸出可用;之後由地圖頁取代,整個資料夾刪掉。
- `spike-map/_components/SpikeMap.tsx`:關掉伺服器端產生,地圖只在瀏覽器載入。
- `spike-map/_components/SpikeMapClient.tsx`:Leaflet 地圖、3 個試做點和點合併;自己引入 Leaflet 和點合併套件的樣式,點的圖示用 `L.divIcon`(預設圖檔打包後路徑會跑掉)。

## 對外的接口

沒有。頁面由 Next 依資料夾路徑載入,別處不引用 `app/` 內的檔案。

## 改的時候注意

- 網站是靜態輸出(`next.config.ts` 的 `output: "export"`):不能用需要伺服器的功能(API route、動態轉址)。
- lint 擋 `app/` 引用爬蟲(別名和相對路徑都擋)、`node:fs`、直接引用 `theme/default`(`eslint.config.mjs`、`docs/architecture.md`)。
- 改了 token 或元件,範例頁會跟著變;跑 `npx playwright test tests/e2e/design.spec.ts`。
- 地圖程式和 Leaflet 樣式只在地圖頁引入,不進首頁;改完跑 `npm run test:e2e`。
