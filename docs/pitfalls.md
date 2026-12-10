# 潛規則表

程式碼和工具看不出來、但改的時候會踩到的連動。一列一條;查證過才寫。

| 情況 | 會怎樣 | 怎麼做 | 出處 |
|---|---|---|---|
| 本機跑 `npm run test:e2e` 時,3100 埠已經有伺服器在跑(例如上一次留下的、或自己用正式資料打包後開的) | Playwright 設了 `reuseExistingServer`(非 CI 時),會直接用那個伺服器,不重新打包;看到的可能不是範例資料,改壞資料檔的檢查也會「通過」 | 跑 e2e 前先確認 `lsof -i :3100` 沒有輸出 | `playwright.config.ts`、T-003 |
| 打包讀哪份品牌資料 | 預設讀 `data/brands.json`;環境變數 `BRANDS_FILE` 可以換檔;e2e 打包固定用 `data/fixtures/brands.sample.json` | 本機要看範例資料就設 `BRANDS_FILE=data/fixtures/brands.sample.json` | `lib/data/loadBrands.ts`、`playwright.config.ts`、T-003 |
| 使用者系統開了「減少動態」(無障礙設定) | `app/globals.css` 最後一條全域規則把全站所有動畫、轉場壓到瞬間完成;之後地圖縮放這類動畫在這些使用者電腦上也會直接跳過去(這是對的行為) | 要讓某段動畫在「減少動態」時換成別的樣子,用 `motion-safe:`／`motion-reduce:` 或 `app/styles/effects.css` 的 `enter-*` 寫法;不要以為是 bug 去拿掉全域規則 | `app/globals.css`、T-002 |
| 用字串拼樣式 class 或 CSS 變數名(例如 `bg-` 加職業 id) | Tailwind 打包時只把原始碼當文字掃,拼出來的名稱掃不到,不會產生樣式,畫面吃不到顏色 | class 和變數名完整寫出來(`theme/default/assets.ts`、`app/design/_components/tokens.ts` 都是逐字寫) | `theme/README.md`、T-002 |
| 改 `lib/brands/schema.ts` 裡 `brandSchema` 的 id、名稱、產業、加盟頁網址、統一編號,或 `brandLocationSchema` 的地址、經緯度 | 品牌名單的格式驗證(`crawler/sourceSchema.ts`)直接取用這些欄位規則,會跟著變;名單可能突然驗證不過 | 改完一起跑 `npx vitest run tests/unit/crawler-sources.test.ts` | `crawler/sourceSchema.ts`、T-005 |
| 新增品牌時只用瀏覽器打開官網確認 | 有些官網的 HTTPS 憑證鏈不完整,瀏覽器會自己補齊所以看起來正常,但 Node 的 `fetch` 直接連線失敗(`UNABLE_TO_VERIFY_LEAF_SIGNATURE`),爬蟲抓不到 | 新品牌除了人工打開官網,也要用程式試抓一次 robots.txt 和加盟頁 | `docs/brand-survey.md`、T-005 |
