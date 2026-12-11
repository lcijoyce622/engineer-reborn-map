# crawler

爬蟲層(對照 `docs/architecture.md`):在本機手動跑,抓品牌官網、整理成品牌資料檔 `data/brands.json`。只引用品牌領域 `lib/brands/`。

## 怎麼跑

1. `nvm use`(要 Node 22.18 以上;版本不夠會印「爬蟲要 Node 22.18 以上,先跑 nvm use」)。
2. 全部品牌:`npm run crawl`;只抓一個品牌:`npm run crawl -- --only <品牌 id>`(名單上其他品牌照上次的資料不動)。
3. 跑完看終端機摘要:各品牌結果、過時的品牌、有變化的品牌、新出現或改變的網址、被丟掉的連結;新網址要人工掃過。
4. `data/brands.json`、`data/geocode-cache.json` 照一般分支流程 commit、開 PR 到 dev。

全部品牌約 5～10 分鐘:同一個網站兩次請求至少間隔 10 秒(robots.txt 要求更久就照它)。

## 檔案

- `main.ts`:進入點;讀名單和上次資料 → 跑 → 合併 → 寫檔 → 印摘要。沒寫檔時結束碼 1。
- `run.ts`:每個品牌照狀態 `fetching → parsing → enriching → geocoding → done`,任一步失敗回 `failed(錯誤代碼)`;解析出來全空也算失敗。加盟頁解析完會抓名單上的費用頁,費用頁失敗不算品牌失敗,那頁的費用沿用上次。
- `merge.ts`:成功用新資料;失敗保留上次並標過時;名單上沒有的拿掉;`--only` 沒跑的品牌原樣留著。
- `store.ts`:讀上次資料(版本 1 自動換算成版本 2;壞掉當第一次跑)、寫資料檔(先整份驗證,寫暫存檔再改名)、座標快取。
- `summary.ts`:終端機摘要(含費用頁失敗、費用說明待確認)。
- `fetchPage.ts`:抓網頁(robots.txt、間隔、轉址限同網域、2 MB、30 秒、只收網頁、big5 解碼)。`robots.ts`:robots.txt 解析。`urls.ts`:同網域判斷、連結檢查。
- `html.ts`:解析規則共用的找法(含沒寫年份的日期:依抓取日判斷今年或明年)。`money.ts`:金額原文整理成最小值、最大值,「免」記成 0 元(`free`),「現金 X 萬或不動產」取現金金額(`parseCashOption`)。
- `company.ts`:用統編查政府公司登記資料(只讀公司名和地址),兩次查詢之間等一下。`geocode.ts`:地址拆欄位、查 Nominatim(有區名就帶區名)、快取。
- `args.ts`:命令列參數(`--only` 只收一個品牌)。`config.ts`:間隔、上限、外部服務網址、官網費用的來源名稱 `OFFICIAL_FEE_SOURCE_NAME`。`types.ts`:爬蟲內部型別。
- `adapters/<品牌 id>.ts`:每個品牌一個解析規則。
- `feePages/<品牌 id>.ts`:費用頁解析規則(金額寫在官網另一頁的品牌,只讀費用和洽詢原文)。
- `fees.ts`:費用合併(有數字的優先,加盟頁在前,每筆補來源)和費用說明判斷(有金額／要洽詢／只在圖片／沒提;都沒依據時沿用上次,再沒有就列成待確認)。
- `sourceSchema.ts`:品牌名單的格式驗證和型別 `BrandSource`(欄位規則取 `lib/brands/schema.ts` 的同名欄位;`adapter` 必須是函式;`feePages` 要跟加盟頁同網站;`feeHint` 是人工確認的費用狀態)。
- `sources.ts`:品牌名單 `BRAND_SOURCES`;調查結果見 `docs/brand-survey.md`。

## 對外的接口

- 指令:`npm run crawl [-- --only <品牌 id>]`。
- `BRAND_SOURCES`、`brandSourceSchema`、`brandSourcesSchema`、`BrandSource`。

## 改的時候注意

- 新增品牌:先由人打開官網確認是正牌、沒有轉到別的網站,也用程式試抓一次(`docs/pitfalls.md` 憑證鏈那條);再在 `sources.ts` 加一筆、`adapters/<id>.ts` 加解析規則、`tests/fixtures/crawler/<id>.html` 存最小片段並寫測試。
- 解析規則只回原始連結,不自己檢查網域(`run.ts` 統一檢查);只寫這個品牌的判斷,共用的找法放 `html.ts`。
- 名單不收個人姓名和手機;網址只收 https。遇到 403、驗證碼、登入一律不繞過。
- 這裡的檔案由 Node 直接跑:不用 `enum`、`namespace`;只當型別用的 import 寫 `import type`(lint 會擋)。
- 改名單或格式後跑 `npx vitest run tests/unit/crawler-sources.test.ts`;改爬蟲跑 `npx vitest run tests/unit/crawler-*.test.ts`。
