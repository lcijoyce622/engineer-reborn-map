# tests

## 檔案

- `unit/smoke.test.ts`:Vitest 煙霧測試,確認測試工具能跑。
- `unit/brand-builder.ts`:測試用品牌產生器(`makeBrand`、`makeFile`)。
- `unit/brands-derive.test.ts`:資金門檻、篩選、排序、有幾種職業。
- `unit/brands-format.test.ts`:金額、數量、日期(台灣時間)顯示格式。
- `unit/list-filters.test.ts`:網址 ↔ 篩選條件、切換、`brandIdFrom`、`fillCopy`,和面板內容不把爬來的文字當 HTML。
- `unit/brand-contact.test.ts`:`telHref`、`mailtoHref`。
- `unit/shell-nav.test.ts`:網址對到哪個分頁(`navIdOf`)。
- `unit/intro.test.ts`:開場「看過」紀錄讀寫(含瀏覽器擋儲存)、開場狀態、頁尾彩蛋挑句(`pickIndex`)。
- `unit/brands-schema.test.ts`:資料格式驗證和範例檔。
- `unit/load-brands.test.ts`:讀資料檔和三種錯誤。
- `fixtures/brands/`:`not-json.json`(不是 JSON)、`invalid-url.json`(網址是 `javascript:`),給 `load-brands.test.ts` 用;`not-json.json` 也給 `crawler-store.test.ts` 用(上次的資料檔壞掉);`v1.json`(版本 1 的資料檔)給 `crawler-store.test.ts` 測自動換算。
- `unit/crawler-sources.test.ts`:品牌名單格式(https 網址、統編、id 和網址不重複、不認得的欄位、解析規則必須是函式)和水果以外 9 類都有品牌。
- `unit/crawler-*.test.ts`:爬蟲各模組(抓網頁、robots、網域檢查、HTML 工具、金額、政府資料、轉座標、跑品牌、合併、摘要、讀寫檔、命令列參數)。抓網頁的測試用本機起的 `node:http` 伺服器,其他外部服務用 `unit/crawler-helpers.ts` 的假依賴,不打外網。
- `unit/crawler-adapters-a.test.ts`、`unit/crawler-adapters-b.test.ts`:每個品牌的解析規則;片段在 `fixtures/crawler/<品牌 id>.html`(從官網切出的最小片段,手機和人名已換掉),用 Vitest 的 `?raw` 讀(`raw-imports.d.ts` 宣告型別);新品牌分批在 `unit/crawler-adapters-c0.test.ts`～`c9.test.ts`。
- `unit/crawler-fee-pages.test.ts`:費用頁解析規則,片段在 `fixtures/crawler/fee-<品牌 id>.html`。`unit/crawler-fees.test.ts`:費用合併和費用說明判斷。
- `unit/theme.test.ts`:主題素材對照表完整(每個職業和門檻都有名稱、圖示、顏色變數)、文案都有值;梗文案跟 `docs/humor.md` 原文一字不差。
- `e2e/design.spec.ts`:設計範例頁 `/design/`:token、元件狀態、手機 44px、對比、素材規格、鍵盤操作、圖片載不到、減少動態;另含首頁吃到全域樣式。
- `e2e/a11y.ts`:e2e 共用的無障礙門檻(手機尺寸、44px、焦點框、AA 對比)和對比計算 `contrastRatio`。
- `e2e/shell.spec.ts`:版面外框:電腦頂欄、手機底部分頁、頁尾、關於頁、重看開場、鍵盤操作、對比、768px 斷點。
- `e2e/list.spec.ts`:清單頁:表格與卡片、篩選、搜尋排序、詳細面板、手機篩選整頁、鍵盤操作、網址參數亂填、關掉 JavaScript。
- `e2e/fees.spec.ts`:詳細面板的費用來源連結和費用說明(用範例資料)。
- `e2e/smoke.spec.ts`:首頁打得開、是地圖頁。
- `e2e/intro.spec.ts`:開場:第一次進站跳提示、看過不再跳、重看開場、鍵盤、手機、擋儲存、減少動態、從品牌連結進站。
- `e2e/not-found.spec.ts`:404 頁、頁尾彩蛋、頁尾不撐高頁面。
- `e2e/map.spec.ts`:地圖頁:點和合併點、篩選、小卡和面板、清單頁不下載地圖程式、圖磚載不到、手機版、4G 網速、OSM 標示、詳細面板表格框線。
- `e2e/introState.ts`:e2e 打包版的埠號和網址、「看過開場」和「沒看過」兩份瀏覽器紀錄(設定檔和開場測試共用)。
- `e2e/tiles.ts`:`stubTiles`(圖磚回透明圖,可延遲)、`blockTiles`(圖磚失敗);打開首頁的 e2e 都要先攔截,不打外網。
- `unit/map-status.test.ts`:地圖載入狀態 `nextMapStatus`。

## 怎麼跑

- 單元測試:`npm run test:unit`(只跑 `**/*.test.ts`,排除 `tests/e2e/`)。
- e2e:`npm run test:e2e`(`playwright.config.ts` 預設帶「看過開場」,既有測試開地圖頁不會被開場擋住;開場測試用 `test.use({ storageState: NO_INTRO_STATE })` 清空。先用範例檔 `data/fixtures/brands.sample.json` 打包 `npm run build`,再用 `scripts/serve-static.mjs` 開在 3100;只跑 Chromium)。靜態伺服器對 html、js、css 這類文字檔用 gzip 回傳,跟正式站一樣。第一次要 `npx playwright install chromium`。

## 對外的接口

沒有。

## 改的時候注意

- 新的單元測試檔名用 `*.test.ts`,e2e 用 `*.spec.ts` 放 `tests/e2e/`。
- 根目錄設定檔和 `tests/` 受 lint 限制,不能引用 `node:fs`(`docs/architecture.md`)。
