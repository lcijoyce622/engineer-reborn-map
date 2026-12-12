# 潛規則表

程式碼和工具看不出來、但改的時候會踩到的連動。一列一條;查證過才寫。

| 情況 | 會怎樣 | 怎麼做 | 出處 |
|---|---|---|---|
| 本機跑 `npm run test:e2e` 時,3100 埠已經有伺服器在跑(例如上一次留下的、自己用正式資料打包後開的,或別的專案的伺服器) | Playwright 設了 `reuseExistingServer`(非 CI 時),會直接用那個伺服器,不重新打包;看到的可能不是範例資料、甚至不是這個網站,改壞資料檔的檢查也會「通過」 | 跑 e2e 前先確認 `lsof -i :3100` 沒有輸出;是別的專案的伺服器就不要關掉它,另寫一份只改埠號的暫時設定(`npx playwright test -c <暫時設定>`),跑完刪掉 | `playwright.config.ts`、T-003 |
| 打包讀哪份品牌資料 | 預設讀 `data/brands.json`;環境變數 `BRANDS_FILE` 可以換檔;e2e 打包固定用 `data/fixtures/brands.sample.json` | 本機要看範例資料就設 `BRANDS_FILE=data/fixtures/brands.sample.json` | `lib/data/loadBrands.ts`、`playwright.config.ts`、T-003 |
| 使用者系統開了「減少動態」(無障礙設定) | `app/globals.css` 最後一條全域規則把全站所有動畫、轉場壓到瞬間完成;之後地圖縮放這類動畫在這些使用者電腦上也會直接跳過去(這是對的行為) | 要讓某段動畫在「減少動態」時換成別的樣子,用 `motion-safe:`／`motion-reduce:` 或 `app/styles/effects.css` 的 `enter-*` 寫法;不要以為是 bug 去拿掉全域規則 | `app/globals.css`、T-002 |
| 用字串拼樣式 class 或 CSS 變數名(例如 `bg-` 加職業 id) | Tailwind 打包時只把原始碼當文字掃,拼出來的名稱掃不到,不會產生樣式,畫面吃不到顏色 | class 和變數名完整寫出來(`theme/default/assets.ts`、`app/design/_components/tokens.ts` 都是逐字寫) | `theme/README.md`、T-002 |
| 改 `lib/brands/schema.ts` 裡 `brandSchema` 的 id、名稱、產業、加盟頁網址、統一編號,或 `brandLocationSchema` 的地址、經緯度 | 品牌名單的格式驗證(`crawler/sourceSchema.ts`)直接取用這些欄位規則,會跟著變;名單可能突然驗證不過 | 改完一起跑 `npx vitest run tests/unit/crawler-sources.test.ts` | `crawler/sourceSchema.ts`、T-005 |
| 新增品牌時只用瀏覽器打開官網確認 | 有些官網的 HTTPS 憑證鏈不完整,瀏覽器會自己補齊所以看起來正常,但 Node 的 `fetch` 直接連線失敗(`UNABLE_TO_VERIFY_LEAF_SIGNATURE`),爬蟲抓不到 | 新品牌除了人工打開官網,也要用程式試抓一次 robots.txt 和加盟頁 | `docs/brand-survey.md`、T-005 |
| 手機底部分頁(`app/_components/shell/BottomTabs.tsx`)固定在畫面底部 | 分頁蓋在頁面最下面;`app/layout.tsx` 的 `<body>` 靠 `pb-16` 留出分頁的高度,兩個數字沒一起改,頁尾最後一行會被分頁擋住 | 改分頁高度 `h-16` 時同時改 `pb-16`、`app/_components/map/MapScreen.tsx` 手機地圖區高度(`100dvh-3.25rem-4rem`)和 `app/_components/shell/navItems.ts` 的 `BOTTOM_TABS_HEIGHT`(手機詳細面板停在分頁上方);`tests/e2e/shell.spec.ts` UI-06 量頁尾,`tests/e2e/map.spec.ts` UI-09、UI-17 量地圖區和面板 | `app/layout.tsx`、T-004 |
| 同一串 class 同時有兩種顯示方式(例如 `hidden` 和 `inline-flex`) | 生效的是樣式檔裡排在後面的那個,不是 class 寫在後面的那個;共用樣式常數裡放了 `inline-flex`,再加 `hidden md:inline-flex` 就藏不起來 | 共用的樣式常數不放顯示方式,由各元件自己加(`app/_components/shell/TopNav.tsx` 的 `TAB`);定位也一樣:`buttonClass()` 自帶 `relative`,要疊在別的東西上的按鈕把 `absolute` 寫在外層 `div`(`app/_components/map/MapOverlays.tsx`) | T-004、T-008 |
| 地圖點(react-leaflet `Marker`)的 `position` 每次給新的陣列 | react-leaflet 看到新陣列就呼叫 `setLatLng`,點合併套件會把那個點拿掉再放回去:開著的小卡被關掉、攤開的點縮回合併點(例:打開詳細面板讓網址變了,畫面重算就發生) | 同一個地點每次給同一個陣列(`app/_components/map/BrandMap.tsx` 的 `positionOf`);`tests/e2e/map.spec.ts` UI-04、UI-05 會在開面板後確認小卡還在 | T-008 |
| Leaflet 的圖層和控制項層級是 400～1000 | 比頂欄(10)、底部分頁(45)、面板(40)、整頁彈窗(50)都高;地圖區外層沒有隔離時,地圖和縮放按鈕會蓋過面板 | 地圖區外層加 `isolate`(`app/_components/map/MapScreen.tsx`),疊在地圖上的東西用 `z-[1000]` 以上,只在地圖區裡比 | T-008 |
| 電腦版頁面高度「扣掉頂欄和頁尾」的 `100dvh-9.125rem` | 清單頁(`app/_components/list/ListScreen.tsx`)和地圖頁(`app/_components/map/MapScreen.tsx`)各寫一份;改頂欄 `md:h-16` 或頁尾高度時只改一處,另一頁會多出捲軸或留白 | 改頂欄或頁尾高度時兩個檔一起改;`tests/e2e/map.spec.ts` UI-13 量地圖區下緣不超過畫面 | T-008 |
| e2e 打開地圖頁 `/`(`playwright.config.ts` 的 `use.storageState`) | 地圖頁第一次進站會跳開場提示框,蓋住整頁、焦點困在框裡;沒帶「看過」紀錄的測試點不到地圖和面板 | 設定檔預設帶「看過開場」(`tests/e2e/introState.ts` 的 `INTRO_SEEN_STATE`);要測開場的測試檔開頭寫 `test.use({ storageState: NO_INTRO_STATE })` 清空(`tests/e2e/intro.spec.ts`) | T-010 |
