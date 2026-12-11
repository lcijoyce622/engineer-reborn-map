# scripts

本機工具,不屬於網站分層(`docs/architecture.md`);lint 允許這裡讀寫檔案。

## 檔案

- `serve-static.mjs`:把 `out/` 當根目錄的靜態伺服器,給本機預覽(`npm run serve`)和 e2e 用。
- `ts-loader.mjs`:讓 Node 直接跑專案的 TypeScript(認得 `@/` 寫法、補上沒寫的 `.ts`);`npm run crawl` 用它。要 Node 22.18 以上。

## 對外的接口

- `node scripts/serve-static.mjs [port]`:埠號預設 3100;啟動時印 `serving out/ on http://localhost:<port>`。
- 認得 `.webp`(主題圖片),回 `image/webp`。
- 路徑結尾是 `/` 或指到資料夾時回該資料夾的 `index.html`;找不到回 `out/404.html` 和狀態 404;網址解碼失敗回 400;路徑跑出 `out/` 回 404。

## 改的時候注意

- 先跑 `npm run build` 才有 `out/`。
- `playwright.config.ts` 的 `webServer` 依賴這支檔的埠號和啟動方式;改了要跑 `npm run test:e2e`。
