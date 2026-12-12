# engineer-reborn-map 架構

更新:2026-12-11(T-006 補爬蟲的 lint 邊界、載入程式和解析共用工具的位置;T-007 補共用小工具和 hook 的位置、網址參數分工、搜尋字的例外)。這一輪的細節見技術設計 `docs/tech-v1.md`。

## 分層

| 層 | 做什麼 | 位置 | 可以引用 |
|---|---|---|---|
| 畫面 | 地圖頁、清單頁、品牌頁、關於頁、版面外框、開場、錯誤頁 | `app/**/page.tsx`、`app/layout.tsx`、`app/_components/` | 共用元件、資料入口(只在打包時跑的頁面檔和根版面 `app/layout.tsx`;標了 `"use client"` 的檔不行)、品牌領域、主題素材 |
| 共用元件 | 按鈕、標籤、面板等跟品牌無關的元件 | `components/ui/` | 只引用 `react` |
| 主題素材 | 文案、職業名和資金門檻名稱、圖片和顏色對照表;頁面只從 `theme/index.ts` 拿 | `theme/`、`public/theme/<主題>/` | 品牌領域的型別與常數(職業 id 對圖示) |
| 資料入口 | 唯一讀品牌資料檔的地方;打包時跑 | `lib/data/` | 品牌領域 |
| 品牌領域 | 型別與格式驗證、常數、資金門檻、篩選、排序、顯示格式;純計算 | `lib/brands/` | 不引用其他層 |
| 爬蟲 | 抓官網、解析、整理、補資料、轉座標、寫資料檔;只在本機手動跑 | `crawler/` | 品牌領域 |

不能做的:

- 畫面不引用爬蟲;網站不讀寫檔案,只有資料入口讀品牌資料檔(打包時)。
- `lib/` 不引用 `app/`、`components/`、`crawler/`、`theme/`。
- 共用元件不引用 `lib/`、`app/`、`theme/`:只收 props。
- 品牌領域不讀寫檔案、不打網路。
- 只有爬蟲寫 `data/`。

## 新東西放哪

| 要加的東西 | 放哪 | 命名 |
|---|---|---|
| 新頁面 | `app/<路徑>/page.tsx` | 路徑英文小寫 |
| 錯誤頁(404) | `app/not-found.tsx`(打包成 `out/404.html`);文字從 `theme.copy.notFound` 拿 | — |
| 開場流程 | 狀態怎麼走在 `app/_components/intro/introStatus.ts`;`useIntro` 只由地圖頁 `map/MapView.tsx` 掛,開場關掉前地圖頁不開品牌面板 | — |
| 頁面用的區塊元件 | `app/_components/<模組>/`(filters、map、list、brand、shell、intro) | 大寫開頭 |
| 畫面用的 hook | 用到它的模組資料夾 | `use` 開頭 |
| 共用元件 | `components/ui/` | 大寫開頭 |
| 品牌規則、篩選、排序、顯示格式 | `lib/brands/` | `matches…`、`…Of`、`format…` |
| 產業、資金門檻、欄位名這類常數 | `lib/brands/constants.ts` | 大寫底線 |
| 金額、數量的顯示單位和固定字(萬、元、起、未公開、—) | `lib/brands/constants.ts`(品牌領域要用,不能引用主題素材) | 大寫底線 |
| 給人看的文字(梗文案、畫面上的錯誤文字) | `theme/default/copy.ts` | — |
| 職業圖示、角色圖 | `public/theme/default/`,對照表在 `theme/default/` | 用職業 id 命名 |
| 品牌名單的格式驗證和 `BrandSource` 型別 | `crawler/sourceSchema.ts`;欄位規則直接取 `lib/brands/schema.ts` 的同名欄位 | — |
| 新品牌 | `crawler/sources.ts` 加一筆,`crawler/adapters/<品牌 id>.ts` 加解析規則;金額寫在官網另一頁的,`crawler/feePages/<品牌 id>.ts` 加費用頁解析規則,名單的 `feePages` 列那一頁 | 品牌 id 英文小寫加 `-` |
| 費用合併(多頁的費用挑哪一筆、補來源)和費用說明判斷 | `crawler/fees.ts` | — |
| 爬蟲的間隔、上限 | `crawler/config.ts` | 單位寫進名稱 |
| 呼叫外部服務時的等待間隔(抓網頁、查座標、查政府資料) | 該服務自己的模組(`fetchPage.ts`、`geocode.ts`、`company.ts`),進入點 `main.ts` 只負責組裝 | `create…` |
| 解析規則共用的找法(按行取文字、電話、email、地址、公司名、沒寫年份的日期) | `crawler/html.ts`;金額相關(含「免」記成 0 元)放 `crawler/money.ts` | `find…`、`…Of` |
| 讓 Node 直接跑 TypeScript 的載入程式(爬蟲用) | `scripts/ts-loader.mjs` | — |
| 試做頁、暫時頁 | `app/<路徑>/_components/`,正式功能做好後整個資料夾刪掉 | — |
| 設計範例頁 `/design` 的區塊 | `app/design/_components/`(上線後保留) | 大寫開頭 |
| 設計 token(顏色、字、圓角、陰影、動態) | `app/globals.css`;元件只用 token,不寫色碼 | 照 `docs/design.md` |
| 只在地圖用的樣式(地圖點、合併點、小卡外殼) | `app/_components/map/map.css`,由 `BrandMap.tsx` 引入,跟著地圖程式一起載入;色碼一樣只用 token | — |
| 特效樣式(亮面、提示框外框、進場動畫) | `app/styles/effects.css`,由 `app/globals.css` 匯入 | `@utility` 小寫加 `-` |
| 瀏覽器設定(開場看過沒) | `app/_components/intro/introSeen.ts` 集中讀寫,包錯誤處理;其他模組只呼叫它的函式 | 前綴 `reborn-map:` |
| 站內網址、外部連結網址、文字連結樣式 | `app/_components/links.ts`;頁面和外框都從這裡拿,不手拼網址 | `ROUTES`、`EXTERNAL_LINKS` |
| 好幾個模組共用的畫面小工具(文案填值這類) | `app/_components/` 最上層(例:`fillCopy.ts`、`links.ts`) | 小寫開頭 |
| 畫面用的 hook 被第二個模組用到時 | 從原本的模組資料夾搬到 `app/_components/` 最上層(例:`useIsMobile.ts` 在地圖頁也要用時從 `brand/` 搬到 `app/_components/useIsMobile.ts`) | `use` 開頭 |

## 共用的寫法

- 錯誤格式:`{ status: "ok"; value } | { status: "error"; error: { code; message } }`(爬蟲、網址解析);打包時讀資料出錯直接丟錯。
- 常數和設定:上表的位置,程式裡不直接寫產業、門檻、狀態字串和數字。
- 狀態:流程走到哪用單一個狀態值表示(爬蟲每個品牌、開場、地圖載入,見技術設計「狀態」段)。
- 篩選條件只存在網址上;開場看過沒存在瀏覽器;品牌資料打包時放進頁面。同一份資料只有一個來源。例外:搜尋框打字中的文字先存在畫面(網址那份會去掉前後空白,直接綁會吃掉打到一半的空白),網址的 `q` 才是正式來源,分享和重新整理都照網址。
- 網址參數的分工:`industry`、`tier`、`q` 只由篩選模組(`app/_components/filters/useFilterUrl.ts`)改,用 `history.replaceState`(不記歷史);`brand` 只由品牌模組(`app/_components/brand/useBrandUrl.ts`)改,打開用 `pushState`(按上一頁先關面板)。改網址時第一個參數一律傳 `null`:傳 `history.state` 會帶 Next 的內部標記,`useSearchParams` 就不更新。讀網址參數用 `app/_components/SearchParamsReader.tsx`(外面的 `Suspense` 只包它,不包畫面),讀到的 `search` 傳給這兩個 hook。

## 長太大的警訊

- 單一檔案超過 300 行(品牌名單 `crawler/sources.ts` 除外:一個品牌一行引用、一行名單,沒有邏輯,長度跟品牌數成正比)
- 一個解析規則裡出現別的品牌的判斷(該拆成共用小工具)
- 畫面元件裡出現金額或門檻的計算(該搬到品牌領域)

## 寫成 lint 的邊界

由建骨架那張單寫進 ESLint(`no-restricted-imports`),每條用暫時檔故意違反一次確認會報錯。別名(`@/crawler`)和相對路徑(`../crawler`)寫法都要擋;涵蓋 `ts`、`tsx`、`mts`、`cts`、`js`、`jsx`、`mjs`、`cjs`。目前擋不住 `require("fs")` 和執行時才載入的 `import()`,等爬蟲或資料入口的單用到時再補。

- `app/**`、`components/**`、`theme/**` 不引用 `@/crawler/*`
- `app/**` 不引用 `@/theme/default/*`(只從 `@/theme` 拿)
- `components/ui/**` 不引用 `@/lib/*`、`@/app/*`、`@/theme/*`
- `lib/**` 不引用 `@/app/*`、`@/components/*`、`@/crawler/*`、`@/theme/*`
- `lib/brands/**` 不引用 `node:fs`、`fs`、`@/lib/data/*`(相對路徑 `../data` 也擋)
- 除了 `lib/data/**`、`crawler/**`、`scripts/**`(本機工具,例如靜態伺服器),不引用 `node:fs`、`fs`
- `crawler/**` 不引用 `@/app/*`、`@/components/*`、`@/theme/*`、`@/lib/data/*`(T-006)
- `crawler/**`、`lib/brands/**`、`scripts/**` 只當型別用的 import 要寫 `import type`(爬蟲由 Node 直接跑 TypeScript,少寫 `type` 只有執行時才會壞;T-006)
