# 潛規則表

程式碼和工具看不出來、但改的時候會踩到的連動。一列一條;查證過才寫。

| 情況 | 會怎樣 | 怎麼做 | 出處 |
|---|---|---|---|
| 本機跑 `npm run test:e2e` 時,3100 埠已經有伺服器在跑(例如上一次留下的、或自己用正式資料打包後開的) | Playwright 設了 `reuseExistingServer`(非 CI 時),會直接用那個伺服器,不重新打包;看到的可能不是範例資料,改壞資料檔的檢查也會「通過」 | 跑 e2e 前先確認 `lsof -i :3100` 沒有輸出 | `playwright.config.ts`、T-003 |
| 打包讀哪份品牌資料 | 預設讀 `data/brands.json`;環境變數 `BRANDS_FILE` 可以換檔;e2e 打包固定用 `data/fixtures/brands.sample.json` | 本機要看範例資料就設 `BRANDS_FILE=data/fixtures/brands.sample.json` | `lib/data/loadBrands.ts`、`playwright.config.ts`、T-003 |
