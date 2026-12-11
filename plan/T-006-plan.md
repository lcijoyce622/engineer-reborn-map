---
ticket: T-006
status: ready
size: 大
mode: 陪跑
branch: feat/T-006-crawler
verified: 2026-12-11 未 commit 的工作區(擴充二審查修改後;第四次全量實跑加重抓城市漢堡、天心坊)
updated: 2026-12-11
---

# T-006 plan:爬蟲

對應的單:T-006(單放在哪:跑 `python3 ~/code/ai-config/hooks/scripts/card_location.py`,目前在 `~/code/my-tickets/engineer-reborn-map/tickets/T-006.md`)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。

## 契約(工程面)

- 完成條件:單上的驗收條件全部通過,加上 `npm run check`(型別、lint、單元測試、漏洞檢查)和 `npm run test:e2e` 都過;`data/brands.json` 換成第一次實跑的正式資料;補上 lint 邊界「`crawler/**` 不引用 `@/app/*`、`@/components/*`、`@/theme/*`」並寫進 `docs/architecture.md`;技術設計的爬蟲接口段改成實際的函式名稱。
- 不做(工程面):不動 `app/`、`components/`(T-007 在做);不改 `lib/brands/` 的資料格式(只引用);`crawler/sources.ts` 只替每筆加解析規則;實跑後使用者決定拿掉食香客、全家、洗特樂、85度C(2026-12-10),其他名單內容不改;品牌官網抓不到的不繞過、不換品牌;不並行抓不同網站(依序抓,26 個品牌約 5 分鐘,夠用);不加「把整頁 HTML 存下來」的指令選項(寫解析規則時用暫存資料夾的一次性腳本抓)。
- 分流:大(碰到套件、正式資料、新流程)。

## 上游對照

- 技術設計「工作拆分」T-006:
  - `crawler/`(讀名單 → 抓 → 解析 → 整理金額 → 補政府公司資料 → 轉座標 → 合併上次資料 → 驗證 → 寫檔)→ 作法 4～16
  - 爬蟲防護(只抓名單網址、只讀文字、轉址和連結限同網域、2 MB、30 秒)→ 作法 6、7
  - 本機手動跑、只抓指定品牌(`--only`)→ 作法 1、15、16
  - 試做 Nominatim 和政府資料 → 已做,結果寫回技術設計「要先試做」
- 要先試做:成功。政府公司登記 API 5 個統編都查到;Nominatim 要用分欄查詢(門牌＋路名、段數寫中文數字、去掉里和樓層),5 筆都對到門牌。
- 架構:全部放爬蟲層 `crawler/`(可以讀寫檔案、只引用品牌領域 `lib/brands/`);載入程式放本機工具 `scripts/`;單元測試放 `tests/unit/`,HTML 片段放 `tests/fixtures/crawler/`。
- 畫面:不適用。

## 作法

一步一行:改哪個檔｜哪個元件或函式｜改成什麼｜沿用哪個既有的｜對應測試編號。細節在實作清單 `.git/worktrees/t-006-crawler-00df26/task/T-006/brief.md`。

1. `scripts/ts-loader.mjs`｜版本檢查、`registerHooks` 的 `resolve`、`load`｜檔案開頭先檢查 Node 版本,低於 22.18 印「爬蟲要 Node 22.18 以上,先跑 nvm use」並結束碼 1;通過才用 `await import("node:module")` 動態拿 `registerHooks`(靜態 import 在舊版會在檢查前就失敗);把 `@/` 換成專案根目錄、沒寫副檔名的相對路徑補 `.ts`／`/index.ts`、`.ts` 檔用 `module-typescript` 載入｜新寫,放本機工具 `scripts/`(暫存資料夾的試做版已驗證能讀名單)｜ACT-01、ERR-14
2. `package.json`｜`scripts.crawl`、`dependencies`｜加 `"crawl": "node --import ./scripts/ts-loader.mjs crawler/main.ts"`;`dependencies` 加 `htmlparser2` 12.0.0、`domutils` 4.1.2(固定版本,跟既有寫法一樣不加 `^`)｜沿用 `package.json` 既有固定版本寫法｜ACT-01、ERR-15
3. `eslint.config.mjs`｜新增一組 `boundary`、一組型別 import 規則｜`files: ["crawler/**"]`,`rules: [NO_APP, NO_COMPONENTS, NO_THEME]`;另加 `{ files: ["crawler/**", "lib/brands/**", "scripts/**"], rules: { "@typescript-eslint/consistent-type-imports": "error" } }`(Node 直接跑 TypeScript 時,只當型別用的 import 沒寫 `type` 會在執行時壞)｜沿用 `eslint.config.mjs` 的 `boundary`、`NO_APP`、`NO_COMPONENTS`、`NO_THEME`｜ERR-16、ERR-17
4. `crawler/config.ts`｜常數｜`FETCH_DELAY_MS = 10_000`、`GEOCODE_DELAY_MS = 1_100`、`MAX_RESPONSE_BYTES = 2 * 1024 * 1024`、`FETCH_TIMEOUT_MS = 30_000`、`MAX_REDIRECTS = 5`、`USER_AGENT = "engineer-reborn-map-crawler/1.0 (+https://github.com/lcijoyce622/engineer-reborn-map)"`、`ALLOWED_LINK_HOSTS = ["line.me", "lin.ee"]`、`BRANDS_FILE_PATH = "data/brands.json"`、`GEOCODE_CACHE_PATH = "data/geocode-cache.json"`、政府 API 和 Nominatim 的網址｜照技術設計「常數與設定」,拿掉 `ABORT_FAILURE_RATIO`｜—
5. `crawler/types.ts`｜型別｜`BrandAdapter`、`AdapterOutput` 照技術設計共用接口(解析規則只回原始連結,不做網域檢查)、`BrandOutcome`(`{ id; status: 'done' | 'failed'; code?: CrawlErrorCode; brand?: Brand; droppedLinks: string[] }`)、`CrawlDeps`(注入抓網頁、查公司、轉座標、現在時間)｜沿用 `lib/brands/types.ts` 的 `Brand`、`Result`、`CrawlErrorCode`｜—
6. `crawler/urls.ts`｜`isSameSite(a, b)`、`keepLink(href, pageUrl)`、`filterLinks(output, pageUrl)`｜同網域 = 去掉開頭 `www.` 後主機名相同,或是官網主機的子網域;連結只收 `https:`,主機要同網域或在 `ALLOWED_LINK_HOSTS`(含子網域);`filterLinks` 一次檢查解析結果的 `contacts.formUrl`、`contacts.line`、`briefings[].url`,不符的改 `null` 並收進被丟掉的連結;由 `run.ts` 統一呼叫,解析規則不各自檢查(使用者 2026-12-10 決定)｜新寫,放 `crawler/`｜ERR-05、ERR-06、UNIT-02
7. 【難】`crawler/fetchPage.ts`｜`fetchPage(url, opts)`、`createPoliteFetcher(deps)`｜手動跟轉址(`redirect: "manual"`,最多 5 次,每一跳都要同網域,否則 `REDIRECTED_OFFSITE`);邊讀邊算位元組,超過 2 MB 中斷回 `TOO_LARGE`;30 秒 `AbortSignal.timeout` 回 `TIMEOUT`;401/403/429 回 `HTTP_BLOCKED`,其他非 2xx 回 `HTTP_FAILED`;`Content-Type` 不是 `text/html` 回 `NOT_HTML`;編碼照 `Content-Type` 或 `<meta charset>`(支援 big5);同一個網站兩次請求間隔取 `FETCH_DELAY_MS` 和 robots 的 `Crawl-delay` 較大者;每個請求帶 `USER_AGENT`｜參考 T-005 試抓程式的 `readCapped`、`get`(暫存筆記資料夾 `T-005-trial-fetch.mjs`)｜ERR-01～ERR-04、ERR-07、ERR-08、ACT-09
8. `crawler/robots.ts`｜`parseRobots(text)`、`robotsAllows(rules, path)`、`crawlDelayOf(rules)`｜照 RFC 9309:有本站專屬群組只用它,沒有才用 `*`;最長前綴決定,同長 Allow 勝;robots.txt 404／410 和其他 4xx 算允許,5xx 算不允許(`ROBOTS_DISALLOWED`);連不上或憑證錯誤 → `HTTP_FAILED`(一樣不抓加盟頁)｜沿用 T-005 試抓程式的 `robotsAllows`(改寫成 TS)｜ERR-09、UNIT-03
9. `crawler/html.ts`｜`loadHtml(html)`、`textOf(node)`、`findByText(doc, pattern)`、`linksOf(doc)`、`labelValue(text, label)`、`linesOf(node)`、`findPhone(text)`、`findEmail(text)`、`findAddress(text)`、`findCompanyName(text)`(解析規則共用的欄位工具,實作時補,避免 26 個規則各寫一份)｜用 `htmlparser2.parseDocument` 和 `domutils`;只取文字和 `href`,不執行、不取 `<script>`、`<style>` 的內容｜新寫,放 `crawler/`(單一品牌不寫進這裡)｜UNIT-04
10. `crawler/money.ts`｜`parseMoney(raw, period)`｜「80 萬」「80～120 萬」「35 萬起」「最高 120 萬」「8,000 元」「每月 3,000 元」「洽詢」「NT$800,000」轉成 `Money`(單位元,最小、最大值);看不懂的保留原文、最小最大都 `null`｜沿用 `lib/brands/constants.ts` 的 `YUAN_PER_WAN`｜UNIT-01
11. `crawler/adapters/<品牌 id>.ts` × 26｜每個品牌一個 `BrandAdapter`｜只回官網上有的欄位(費用、門市數、坪數、說明會、加盟專線、LINE、email、表單網址、總部地址、公司名);連結回原始 `href`(相對網址也照原樣,`run.ts` 會補全並檢查);電話只收市話和 0800,`09` 開頭的手機號碼丟掉;不收人名｜共用 `crawler/html.ts`、`crawler/money.ts`｜UNIT-05(每個品牌一條)
12. `crawler/sourceSchema.ts`、`crawler/sources.ts`、`tests/unit/crawler-sources.test.ts`｜`brandSourceSchema` 加 `adapter`;名單每筆加 `adapter: <品牌>Adapter`;名單測試的 `valid` 補 `adapter`｜`adapter: z.custom<BrandAdapter>((v) => typeof v === "function")`;其他欄位不動;名單測試 ERR-05 拆成「`adapter: "x"` 被擋」和「多一個 `foo: 1` 欄位被擋」｜沿用 `crawler/sourceSchema.ts:6`、`tests/unit/crawler-sources.test.ts:6-13`｜UNIT-06
13. `crawler/company.ts`｜`lookupCompany(taxId)`｜只用統編查(使用者 2026-12-10 決定,用公司名查可能對到同名別家);只取公司名 `Company_Name`、地址 `Company_Location`,其他欄位(含負責人)不讀;查不到或 API 失敗回 `null`,不算失敗;沒有統編的品牌不查｜新寫,網址照試做那支 API｜ERR-10、UNIT-07
14. `crawler/geocode.ts`｜`normalizeAddress(address)`、`geocode(address, deps)`｜先去掉開頭郵遞區號和「臺灣／台灣」,「台」統一寫成「臺」;拆成 `{ city, district, road, street }`(段數字轉中文,`street` = 「門牌 路名」),去掉里、樓層、之、括號;對不到回 `null`;先查快取 `data/geocode-cache.json`;沒有才打 Nominatim 分欄查詢,查不到門牌退一步查「路名, 區, 縣市」;兩次都查不到回 `GEOCODE_FAILED`;兩次 Nominatim 間隔 `GEOCODE_DELAY_MS`｜新寫,查法照試做｜ACT-06、UNIT-08
15. 【難】`crawler/run.ts`｜`crawlBrand(source, deps)`、`runCrawl({ sources, previous, only, deps })`｜每個品牌照狀態 `pending → fetching → parsing → enriching → geocoding → done`,任一步失敗 `failed(code)`;解析完用最後的頁面網址跑 `filterLinks`;解析出來的欄位全空 → `PARSE_FAILED`;地址順序:`hqOverride` > 政府資料地址 > 解析規則的總部地址;`city` 一律由 `normalizeAddress(最後採用的地址)` 取得(含手動座標),回 `null` → `GEOCODE_FAILED`;公司名順序:政府資料 > 解析規則,都沒有 → `INVALID_RECORD`;每個品牌組好後先用 `brandSchema` 單獨驗證,不過 → `INVALID_RECORD`｜沿用 `lib/brands/schema.ts` 的 `brandSchema`｜STATE-01～STATE-04、ERR-11
16. `crawler/merge.ts`｜`mergeWithPrevious({ sources, previous, outcomes, only, now })`｜成功 → 新資料、`fresh`;失敗而上次有 → 上次資料、`stale`(已經是 `stale` 保留原本 `since`,`reason` 換成這次的代碼);失敗而上次沒有 → 不放;名單上沒有的品牌拿掉;`--only` 時名單上其他品牌原樣照上次;品牌照名單順序排｜新寫,放 `crawler/`｜STATE-01～STATE-05、UNIT-09
17. `crawler/summary.ts`｜`buildSummary({ previous, next, outcomes })`、`formatSummary(summary)`｜印:每個品牌一行(id、結果、錯誤代碼);過時的品牌;有變化的品牌(比對時不看 `source.fetchedAt`);新出現或改變的網址(`franchiseUrl`、`formUrl`、`line`、說明會網址跟上次比);被丟掉的連結;最後一行「已寫入 data/brands.json」或「失敗:沒有寫檔」加原因｜新寫,放 `crawler/`｜UI-01、UNIT-10
18. `crawler/store.ts`｜`readPrevious(path?)`、`writeBrandsFile(file, path?)`、`readGeocodeCache(path?)`、`writeGeocodeCache(cache, path?)`｜讀上次資料用 `parseBrandsFile`(讀不到或壞掉 → 當成第一次跑,摘要寫一行提醒);寫檔前整份 `parseBrandsFile` 再驗一次,不過就不寫、回錯誤,座標快取照樣寫(查到的座標是對的);寫檔先寫暫存檔再改名(寫到一半中斷不會留下壞檔);JSON 縮排 2、結尾換行｜沿用 `lib/brands/schema.ts` 的 `parseBrandsFile`、`lib/data/loadBrands.ts` 的讀檔寫法｜STATE-06、ERR-12
19. `crawler/args.ts`、`crawler/main.ts`｜`parseArgs(argv, knownIds)`、主程式｜`--only <id>` 只收一個 id(使用者 2026-12-10 決定);id 不在名單 → 印「名單裡沒有這個品牌:<id>」結束碼 1,不抓任何東西;不認得的參數 → 印「不認得的參數:<x>」結束碼 1;跑完印摘要;沒寫檔時結束碼 1｜新寫｜ACT-02、ERR-13
20. `data/geocode-cache.json`、`data/brands.json`｜正式資料｜第一次實跑後產生｜—｜ACT-01
21. `docs/architecture.md`、`docs/tech-v1.md`、`crawler/README.md`、`tests/README.md`、`data/README.md`、`scripts/README.md`｜文件｜架構:「寫成 lint 的邊界」加 `crawler/**` 那一行、`scripts/ts-loader.mjs` 放本機工具;技術設計:共用接口段的爬蟲部分換成實際函式名稱;README 照實際檔案更新;`crawler/README.md` 加「怎麼跑」(`nvm use`、`npm run crawl`、`npm run crawl -- --only <id>`、跑完開 PR 到 dev)｜沿用各 README 既有段落｜—

## 擴充(需求 10～12,2026-12-11 加)

一步一行:改哪個檔｜哪個元件或函式｜改成什麼｜沿用哪個既有的｜對應測試編號。

- E1. `lib/brands/constants.ts`｜`INDUSTRY_IDS`、`INDUSTRIES`｜加 8 種:`braised` 滷味、`bento` 便當自助餐、`noodles` 麵食、`dessert` 甜點烘焙、`hotpot` 火鍋、`education` 補習教育、`beauty` 美容美髮、`fitness` 健身(加在 `laundry` 後面)｜沿用 `lib/brands/constants.ts:3-34`｜EXP-03
- E2. `theme/default/assets.ts`｜`jobs`｜8 個職業:職業名(使用者定)、圖示 `${BASE}/jobs/<id>.webp`、`--color-job-<id>`、`--color-job-<id>-edge`｜沿用 `theme/default/assets.ts:8-19`｜EXP-03
- E3. `app/globals.css`｜`@theme` 職業顏色｜每個新產業一組主色和邊框色,8 組;跟既有 10 組的色相錯開,邊框色比主色深一階｜沿用 `app/globals.css:71` 起的 `--color-job-*`｜EXP-03、e2e design.spec(對比)
- E4. `public/theme/default/jobs/<id>.webp` × 8｜職業圖示｜使用者用 Gemini 生(提示詞在共用筆記資料夾 `T-006-職業圖示提示詞.md`),主對話切開、縮 128×128、轉 WebP、單檔 15 KB 內｜沿用 T-002 規格 `design/references/T-002-icon-prompts.md`｜e2e design.spec(素材規格)
- E5. `data/fixtures/brands.sample.json`｜範例資料｜加 8 個虛構品牌(新產業各 1 個,網址用 `example.com` 子網域、統編和 LINE `null`),11 個變 19 個｜沿用範例檔既有寫法(`data/README.md`)｜brands-schema ACT-09
- E6. `tests/unit/theme.test.ts`、`tests/unit/brands-schema.test.ts`、`tests/unit/load-brands.test.ts`｜寫死的數字｜產業 10 → 18;範例檔品牌 11 → 19;「產業不在 10 種裡」的測試名稱改 18 種｜—｜EXP-03
- E7. 【難】候選品牌調查｜新寫一次性調查腳本(放暫存資料夾,不進版本)+ agent 依產業找候選品牌(官網加盟頁網址)｜每個候選:robots.txt、本機抓加盟頁、使用條款、欄位偵測;結果寫進 `docs/brand-survey.md` 調查表;目標候選約 250 個｜沿用 `crawler/fetchPage.ts` 的 `createPoliteFetcher`、T-005 調查表欄位｜EXP-01
- E8. `crawler/sources.ts`｜名單｜照入選規則挑,每類最多 80 個,先收每類 1 個,其餘依「有寫費用 → 欄位多 → id 字母序」｜沿用 `docs/brand-survey.md` 入選規則｜EXP-02、crawler-sources 測試
- E9. 補統編｜agent 查政府公司登記;官網或登記對得上的列清單給使用者核對,核對過才寫進名單｜沿用這次 13 個品牌的查法(共用筆記 `T-006-統編查詢結果.md`)｜—
- E10. `crawler/adapters/<id>.ts`、`tests/fixtures/crawler/<id>.html`、`tests/unit/crawler-adapters-<批>.test.ts`｜新品牌的解析規則｜每批 15 個品牌,sonnet 平行寫,做法同第 11 步｜沿用第 11 步實作清單｜UNIT-05
- E11. 實跑全部品牌、看摘要、處理失敗的品牌,直到資料檔至少 100 個｜—｜—｜EXP-01、EXP-02

### 擴充的測試項目

見「測試項目」段的 EXP-01～03。

### 擴充的影響範圍

- T-007(清單頁,PR #7 還沒合進 dev)也改了 `theme/`、`lib/brands/format.ts`、範例檔的測試(`load-brands.test.ts` 範例檔 11 個):合進 dev 後這條分支要合一次 dev,範例檔筆數和職業清單一起對。
- 網站上篩選列、地圖點、設計範例頁的職業圖示都是依 `INDUSTRY_IDS` 逐一產生,加產業不用改畫面程式。

## 擴充二:費用頁、費用來源和費用說明(需求 13～16,2026-12-11 加;plan 審查後改寫)

使用者 2026-12-11 決定:只做官網(媒合平台不收);舊版資料檔讀進來時換算;費用頁抓失敗沿用上次;「官網沒提費用」由名單人工標記;有數字的金額優先於只有原文的。

費用頁(官網上寫金額或洽詢說明的另一頁,Fable 2026-12-11 逐站確認,robots 都允許):

| 品牌 id | 費用頁 | 用途 |
|---|---|---|
| `seven-eleven` | `https://www.7-11.com.tw/fr/way.asp` | 加盟金、履約擔保、裝潢 |
| `okmart` | `https://www.okmart.com.tw/alliance_way` | 加盟金、履約擔保、裝潢 |
| `simplemartretail` | `https://www.simplemartretail.com/%E9%80%A3%E9%8E%96%E5%8A%A0%E7%9B%9F/%E5%8A%A0%E7%9B%9F%E4%BB%8B%E7%B4%B9/` | 加盟金、履約擔保、裝潢 |
| `kumon-km` | `https://www.kumon-km.com.tw/franchise/investment/investment.jsp` | 加盟金、保證金、權利金、總投資 |
| `teashop168` | `https://www.teashop168.com.tw/affiliate/index.php?index_id=35` | 總投資(Q&A 寫 250 萬起,含裝修設備) |
| `jaouyang` | `https://www.jaouyang.com/article_d.php?lang=tw&tb=12&id=330&ot=all` | 加盟金、保證金、裝潢、總投資 |
| `austinenglish` | `https://austinenglish.com.tw/奧斯汀美語加盟/` | 總投資、權利金(0 抽成) |
| `yilexilaundry` | `https://www.yilexilaundry.com.tw/faq/` | 加盟金(免)、總投資 |
| `giraffe` | 官網文章「自己創業 vs 加盟」(網址見 `fee/R1.tsv`) | 加盟金 |
| `tomato-co` | `https://tomato-co.com.tw/國內加盟申請/` | 總投資(建議 150 萬以上) |
| `chingshin` | `https://www.chingshin.tw/qa.php` | 洽詢原文 |
| `eje` | `https://www.eje.com.tw/entrepreneurship.html` | 洽詢原文 |
| `wu-tau` | `https://www.wu-tau.com/join_type.php` | 洽詢原文 |

- 加盟頁本身就寫洽詢的:`baoximantou`(改它的解析規則回 `feeNoteText`)。
- `feeHint: "imageOnly"`:`8yotea`、`3good`、`shihshennew`、`myhotpot`、`canthelp`、`libaispicy`。
- `feeHint: "notMentioned"`:`fee/R0～R4.tsv` 狀態是「官網沒提費用」的品牌,加上 `tunjiang`(只有海外代理金)、`comebuy2002`(圖只有優惠)、`chuanci`(只寫報價方式)、`speedy-laundry`(「免加盟金」只在網頁標題)。
- 名單上還沒進網站的品牌(缺公司名等)`feeHint` 填 `null`。

作法(改哪個檔｜改什麼｜沿用｜測試):

- F0. 先問使用者 commit 目前的改動,再把 `origin/dev`(含 T-007)合進這條分支;衝突照兩邊都保留處理,合完跑 `npm run check`、`npm run test:e2e`｜—｜全部既有測試
- F1. `lib/brands/schema.ts`、`lib/brands/constants.ts`、`lib/brands/types.ts`｜`BRANDS_SCHEMA_VERSION` 1 → 2;新增 `FEE_SOURCE_KINDS = ["official", "platform"]`、`FEE_NOTE_STATUSES = ["listed", "contact", "imageOnly", "notMentioned"]`;`moneySchema` 加 `source: { kind, name: 非空, url: httpsUrl, fetchedAt: isoDateTime }`;另外匯出 `moneyValueSchema`(不含 `source`)和型別 `MoneyValue`;品牌加 `feeNote: { status, text: string | null, url: httpsUrl }`,`superRefine`:`status === "contact"` 時 `text` 必須非空|沿用 `httpsUrl`、`isoDateTime`、`refineMinMax`｜UNIT-11
- F2. `crawler/store.ts`｜`readPrevious(path, sources)`:先試版本 2;不過就試版本 1 的格式(`brandsFileSchemaV1`,放 `crawler/store.ts`,只讀用),換算成版本 2:每個費用加 `source = { kind: "official", name: "官網", url: 品牌 franchiseUrl, fetchedAt: 品牌 source.fetchedAt }`,`feeNote` 用 F7 的 `computeFeeNote`(feeNoteText 當 null);兩種都不過才當第一次跑｜沿用 `parseBrandsFile`｜UNIT-14
- F3. `crawler/types.ts`、`crawler/money.ts`｜`AdapterOutput.fees` 改成 `Partial<Record<FeeKey, MoneyValue>>`,加選填 `feeNoteText?: string | null`;`parseMoney`、`free` 回 `MoneyValue`;新增 `FeeAdapter = (html: string, context: AdapterContext) => Result<{ fees: Partial<Record<FeeKey, MoneyValue>>; feeNoteText: string | null }, "PARSE_FAILED">`｜—｜typecheck、UNIT-01
- F4. `crawler/sourceSchema.ts`、`crawler/sources.ts`｜名單每筆加 `feeHint: "imageOnly" | "notMentioned" | null`(預設 null)和 `feePages: { url: httpsUrl, adapter: FeeAdapter }[]`(預設 `[]`);`brandSourcesSchema` 檢查每個費用頁跟加盟頁 `isSameSite`,不是就驗證不過;照上表填|沿用 `brandSourceSchema`、`urls.ts isSameSite`｜UNIT-06、ERR-20
- F5. `crawler/feePages/<品牌 id>.ts`(新,13 個)｜每個匯出 `<camelId>FeePage: FeeAdapter`,只讀上表那一頁的費用或洽詢原文;找不到那頁該有的標題回 `PARSE_FAILED`;片段放 `tests/fixtures/crawler/fee-<品牌 id>.html`;`crawler/adapters/baoximantou.ts` 回 `feeNoteText`｜沿用 `html.ts`、`money.ts`、解析規則的測試寫法｜UNIT-12
- F6. (不做:媒合平台,使用者決定)
- F7. `crawler/fees.ts`(新)｜`mergeFees(parts: { fees, url, fetchedAt }[])`:每個項目依序取第一個 `isMoneyDisclosed` 為真的(加盟頁在前,費用頁照名單順序),都沒有數字才取第一個有原文的,每筆加 `source`(`kind: "official"`、`name: "官網"`、該頁網址、抓取時間);`computeFeeNote({ fees, feeNoteText, feeNoteUrl, feeHint, franchiseUrl, previous })`:任一項 `isMoneyDisclosed` → `listed`;有 `feeNoteText` → `contact`(`url` = 寫那句的頁);`feeHint` → 對應狀態;都沒有 → 上次的 `feeNote`,上次也沒有 → `notMentioned` 並回傳「待確認」記號給摘要｜`isMoneyDisclosed` 搬到 `lib/brands/format.ts` 已有的那支(origin/dev)｜UNIT-13
- F8. `crawler/run.ts`｜加盟頁解析完、補公司資料前,依序抓 `feePages`;某頁失敗:那頁負責的項目改用上次資料裡 `source.url` 等於該頁網址的項目,`feeNote` 用上次的,記進 `feePageFailures`;`isEmptyOutput` 也看 `feeNoteText`;`BrandOutcome` 帶 `feePageFailures`、`feeNoteUnconfirmed`｜沿用 `crawlBrand`、`deps.fetchPage`(robots、間隔、2 MB、30 秒、轉址限同網域照舊)｜STATE-07、STATE-08、ERR-19
- F9. `crawler/summary.ts`｜`withoutFetchedAt` 同時清 `fees.*.source.fetchedAt`;摘要加兩段「費用頁失敗」(品牌 id、網址、錯誤代碼)和「費用說明待確認」(品牌 id)|—｜UNIT-10、UI-02
- F10. 畫面:`app/_components/brand/BrandDetail.tsx`｜費用每一列(`Field`)的原文下面加一行來源連結「來源:{name}」,`href={money.source.url}`、沿用同檔的 `EXTERNAL`、`LINK_CLASS`;費用全部沒有數字時,費用區最上面顯示費用說明(依 `feeNote.status` 取文案;`contact` 填官網原文),後面接「看原頁」連結到 `feeNote.url`。文案加在 `theme/default/copy.ts` 的 `brand`、型別加在 `theme/types.ts`:`feeSource: "來源:{name}"`、`feeNoteContact: "官網寫明要洽詢:「{text}」"`、`feeNoteImageOnly: "官網的費用寫在圖片或 PDF 裡,請點原頁查看"`、`feeNoteNotMentioned: "官網沒有公開費用,請直接聯絡品牌"`、`feeNoteLink: "看原頁"`。清單頁不改(來源都是官網)|沿用 `fillCopy`、`Field`|UI-03、UI-04
- F11. 文件:`docs/tech-v1.md`(資料格式 v2、費用頁步驟、狀態)、`docs/architecture.md`(「新東西放哪」加 `crawler/feePages/`、`crawler/fees.ts`)、`docs/brand-survey.md`(費用頁對照、媒合平台調查表和不收的原因)、`crawler/README.md`、`data/README.md`、`lib/brands/README.md`

範圍對照:`feeNote.url`、摘要的兩段新段落是需求 16、AC-15、AC-16 的延伸(看原頁、失敗看得到),改動小。畫面只動詳細面板的費用區。

測試項目:見「測試項目」段的 UNIT-11～14、STATE-07、STATE-08、ERR-19、ERR-20、UI-02～04、ACT-08、EXP-04(UNIT-10 加一條)。

## 範圍對照

- 需求 1(流程)→ 作法 15、16、18;需求 2(每個品牌解析規則)→ 作法 11、12;需求 3(robots、間隔、UA)→ 作法 4、7、8;需求 4(防護)→ 作法 6、7;需求 5(Nominatim、快取、手動座標)→ 作法 14、15;需求 6(失敗規則)→ 作法 15、16、18;需求 7(`npm run crawl`、`--only`)→ 作法 1、2、19;需求 8(摘要)→ 作法 17;需求 9(試做)→ 已做。
- 會不會改到需求以外的行為:`data/brands.json` 從空清單變成正式資料,網站正式打包會開始顯示真實品牌(本來就是這張單的目的);e2e 用範例檔,不受影響。

## 影響範圍

- 工具查到的:專案沒有設定影響範圍工具;用搜尋確認:`crawler/sourceSchema.ts` 只被 `crawler/sources.ts`、`tests/unit/crawler-sources.test.ts` 引用;`data/brands.json` 只被 `lib/data/loadBrands.ts` 讀(打包時)。
- 人工補的:
  - 潛規則表「改 `lib/brands/schema.ts` 的欄位會連動名單驗證」:這次只引用、不改,名單驗證照跑 `tests/unit/crawler-sources.test.ts`。
  - 潛規則表「憑證鏈不完整 Node 抓不到」:遇到就標 `HTTP_FAILED`,不關掉憑證檢查。
  - `eslint.config.mjs` 的 F 組已經排除 `crawler/**`、`scripts/**`,新加的 crawler 組不會跟 F 組重疊。
  - T-007 共用:`data/brands.json` 換成正式資料後,T-007 本機用正式資料打包會看到真實品牌;T-007 的 e2e 用範例檔。

## 作法選擇

- 選了:自己寫載入程式 `scripts/ts-loader.mjs`,讓 Node 22 直接跑 TypeScript 並看得懂 `@/` 寫法(使用者 2026-12-10 選)。
- 沒選:裝 `tsx`(多一個開發用套件;使用者想少裝套件)。
- 連結檢查:統一在 `run.ts` 做,解析規則只回原始連結(使用者 2026-12-10 選);沒選每個解析規則各自檢查(漏一個外站連結就會進資料)。
- 政府資料:只用統編查(使用者 2026-12-10 選);沒選用公司名查(可能對到同名別家,放上錯的地址)。
- `--only`:只收一個品牌(使用者 2026-12-10 選,照單);沒選一次多個。
- 解析網頁:用 `htmlparser2` + `domutils`(使用者 2026-12-10 選);沒選 cheerio(最新版仍帶有漏洞的 css-what,漏洞檢查會失敗)、不用套件只比對文字(官網排版一變就抓錯)。
- 失敗規則:每個品牌各自判斷,不設「一半以上失敗就不寫」(使用者 2026-12-10 決定)。

## 階段紀錄

- S1 開工:從 `dev`(268a04a)切到 `feat/T-006-crawler`;檔位陪跑(使用者指定)。單在新位置讀得到、plan 寫得進專案的 `plan/`。
- S2 釐清:單改了需求 2、6,AC-2、AC-3,新增 AC-3b,規格「資料量」和備註(拿掉一半門檻、品牌數不寫死、改用 htmlparser2,使用者 2026-12-10 同意);技術設計同步改。大小:大。爬蟲執行方式:自己寫載入程式(使用者選)。
- S3 plan:試做成功並寫回技術設計;作法 21 步;測試分介面、狀態、行為、異常與邊界、單元五類。plan 審查 🔴 7 項全部照改,三個決定照建議(使用者 2026-12-10「照建議」),`approved`。
- S2 再釐清(2026-12-11):使用者決定擴充在這張一起做(網站上至少 100 個品牌、新增 8 種產業、每類最多 10 個、補統編);單加需求 10～12、AC-11～13;拿掉食香客、全家、洗特樂、85度C;6 個品牌補統編。
- S4 實作:主對話寫載入程式、抓網頁、跑品牌、進入點、共用欄位工具和文件;sonnet 三個 agent 寫核心模組和 26 個解析規則(兩批平行)。停下來問 0 次(agent 在陪跑下沒有停下,改成自己決定 10 筆,見「自己決定的事」,超過 5 筆代表實作清單不夠細)、升級 0 次。抓頁面時全家、洗特樂回 403 不繞過;食香客官網內容不可信。

- S5 驗證(2026-12-11):名單 179 個品牌(新增 157 個,拿掉伯爵咖啡);Fable 補查 92 個失敗品牌,政府資料核對後補 40 個統編;第二次全量實跑資料檔 109 個品牌。手動測試項目全部實跑,`npm run check` 442 條、`npm run test:e2e` 37 條通過。東山鴨頭類網站上 0 個(單的 AC-12 只要求新 8 種產業;使用者說找不到可以沒有),再找鴨頭品牌也找不到(沒有官網、或加盟頁沒寫公司名)。

- S6 審查(2026-12-11):需求盲審、慣例審、架構審都派;🔴 1 項(區名切錯)、🟡 多項,使用者「都照建議」全部照改,誤判 1 項(刪許願卡不是這張單的 commit)。改完清空座標快取第三次全量實跑:113 個品牌,多個品牌座標修正。驗收把關第 1 次全部達成。

- PR CI 失敗(2026-12-11):根因是清單頁讀到網址時整塊清單被拆掉重建,慢機器在那一瞬間量到 0(MutationObserver 實測)。改成 `Suspense` 只包讀網址的小元件,清單只更新不重建。弄壞驗證(加回重建)新測試會失敗;`npm run check` 522 條、`npm run test:e2e` 65 條通過,量尺寸和讀網址的測試加壓重複 30 次 300 條全過。
- PR CI 第三次失敗(2026-12-11):分享網址那條測試用變數開網址,沒等就緒就數列數。CPU 調慢 6 倍整套跑又找到:剛打開就打字會被網址上的空搜尋字蓋掉(改成已打字就以打的為準)、程式接上前點品牌沒反應(清單測試打開清單頁一律等就緒)。調慢 6 倍清單、捲動、費用、外框測試 5 輪 220 條全過;`npm run check` 522 條、`npm run test:e2e` 65 條通過。

## 自己決定的事

陪跑的單,實作 agent 照規定應該停下問,但下面這些當下自己決定了;commit 前給使用者看。

- 第 6～19 步:摘要的排版(5 段標題、空的寫「(無)」、提醒放最前面);「過時的品牌」列寫出去的資料裡所有過時的品牌(含 `--only` 沒跑的)｜為什麼:plan 只定了標題和最後兩行｜錯了的代價:改 `crawler/summary.ts` 一個檔
- 第 18 步:寫檔失敗加一個代碼 `WRITE_FAILED`(不在資料格式的錯誤代碼裡,只在爬蟲內部用)｜為什麼:磁碟寫不進去要跟「驗證不過」分開講｜錯了的代價:改 `crawler/store.ts`
- 第 9 步:`labelValue` 的「下一個標籤」定成換行或「不超過 8 字、後面接冒號」的詞｜為什麼:實作清單沒定義｜錯了的代價:某些品牌抓值會多抓或少抓,改 `crawler/html.ts`
- 第 11 步:dayungs 的「設備器具 120 萬」「裝潢工程 100 萬」合成一筆裝潢設備原文,金額不自己加總(顯示「未公開」)｜為什麼:不替官網算數字｜錯了的代價:網站上少一個數字
- 第 11 步:yellowgirl 兩種店型的總投資合併成 95～260 萬、坪數 6～18｜為什麼:資料格式一個品牌只有一筆｜錯了的代價:使用者看不出是兩種店型
- 第 11 步:citywash、mej 的「免加盟金」「免權利金」直接寫成 0 元｜為什麼:`parseMoney` 不認得「免」｜錯了的代價:沒有(0 元就是免)
- 第 11 步:總部地址只收頁面寫明總部／總公司／公司地址的;頁尾只寫地址沒寫是總部的,有的收(sdc、clwfoods、g100)、有的沒收(laya、macc、qburger、cama)｜為什麼:兩批 agent 標準不一｜錯了的代價:有統編的品牌用政府資料地址不受影響;macc 會因沒地址進不了資料檔
- 第 11 步:yellowgirl 的 email 被網站遮住(要解碼才看得到),不收｜為什麼:算繞過防護｜錯了的代價:少一個 email
- 第 11 步:okmart 的消費者服務專線、迷你店申請連結不收;fatdfc 海外代理商 email 不收;cama 兩個表單取第一個｜為什麼:不是加盟用｜錯了的代價:少一個欄位
- 食香客(shixiangke):官網首頁被塞滿無關新聞,解析規則先一律回解析失敗｜為什麼:內容不可信,等使用者決定｜錯了的代價:食香客這次不會出現在網站

- cama café:使用條款寫「禁止使用自動化腳本…等非人工操作」,上下文是 App;使用者 2026-12-11 決定繼續收
- 擴充實跑:地址裡有「村」「鄰」時,`normalizeAddress` 不算進路名(例「黃厝村美港路」原本整段當路名,查不到座標)｜為什麼:4 個品牌卡在這裡｜錯了的代價:改 `crawler/geocode.ts` 一行規則,UNIT-08 有測試
- 擴充二審查:城市漢堡只收主品牌方案卡的「109 萬」當總投資;「免權利金」寫在另一個方案(20 呎智能貨櫃店)的卡片,不收｜為什麼:那是貨櫃店的條件,套到主品牌會誤導｜錯了的代價:改 `crawler/adapters/cityburger.ts` 一處
- 擴充二:公文式教育加盟金「30 萬初始加盟金,簽約享 16 萬」記成 16～30 萬;7-11、OK mart 履約擔保「現金 60 萬或 150 萬不動產」取現金 60 萬｜為什麼:兩個數字擇一,取使用者實際要付的現金或優惠價｜錯了的代價:改對應的費用頁規則
- 擴充實跑:「只有地址、加盟頁沒寫公司名」的品牌,先填了手動座標實跑,結果仍因沒有公司名失敗,已拿掉｜為什麼:手動座標只補地址、不補公司名｜錯了的代價:沒有(已還原)

## 修改檔案

正式改動:

- [新增] `scripts/ts-loader.mjs` — 讓 Node 跑 TypeScript、看得懂 `@/`
- [修改] `package.json`、`package-lock.json` — 加 `crawl` 指令、`htmlparser2`、`domutils`
- [修改] `eslint.config.mjs` — `crawler/**` 的引用邊界
- [新增] `crawler/config.ts`、`crawler/types.ts`、`crawler/urls.ts`、`crawler/fetchPage.ts`、`crawler/robots.ts`、`crawler/html.ts`、`crawler/money.ts`、`crawler/company.ts`、`crawler/geocode.ts`、`crawler/run.ts`、`crawler/merge.ts`、`crawler/summary.ts`、`crawler/store.ts`、`crawler/args.ts`、`crawler/main.ts`
- [新增] 解析規則 179 個(舊名單 22 個 + 擴充 157 個):`crawler/adapters/3good.ts`、`crawler/adapters/8funyay.ts`、`crawler/adapters/8yotea.ts`、`crawler/adapters/all-red.ts`、`crawler/adapters/alliance-laundry.ts`、`crawler/adapters/aniceholiday.ts`、`crawler/adapters/anytimefitness.ts`、`crawler/adapters/apple203.ts`、`crawler/adapters/applefriedchicken.ts`、`crawler/adapters/austinenglish.ts`、`crawler/adapters/ba-dou-yao.ts`、`crawler/adapters/baoshen.ts`、`crawler/adapters/baoximantou.ts`、`crawler/adapters/barista.ts`、`crawler/adapters/blackball.ts`、`crawler/adapters/brianblacktea.ts`、`crawler/adapters/cama.ts`、`crawler/adapters/canthelp.ts`、`crawler/adapters/chanung.ts`、`crawler/adapters/chaorui.ts`、`crawler/adapters/charmyfood.ts`、`crawler/adapters/chatime.ts`、`crawler/adapters/cheogajip.ts`、`crawler/adapters/chickaron.ts`、`crawler/adapters/chickilicious.ts`、`crawler/adapters/chingshin.ts`、`crawler/adapters/chiu-hsiang.ts`、`crawler/adapters/choucook.ts`、`crawler/adapters/chuan-niu.ts`、`crawler/adapters/chuanci.ts`、`crawler/adapters/chuanzueisiang.ts`、`crawler/adapters/chun8888.ts`、`crawler/adapters/ciaowin.ts`、`crawler/adapters/cityburger.ts`、`crawler/adapters/citywash.ts`、`crawler/adapters/clwfoods.ts`、`crawler/adapters/coffeexcoffee.ts`、`crawler/adapters/comebuy2002.ts`、`crawler/adapters/cometrue-coffee.ts`、`crawler/adapters/cpfc2001.ts`、`crawler/adapters/curves.ts`、`crawler/adapters/damingtea.ts`、`crawler/adapters/dannykids.ts`、`crawler/adapters/daruton.ts`、`crawler/adapters/daydaydrinks1.ts`、`crawler/adapters/dayungs.ts`、`crawler/adapters/devil-df.ts`、`crawler/adapters/dicos.ts`、`crawler/adapters/dongcheng-men.ts`、`crawler/adapters/donutes.ts`、`crawler/adapters/eagletw.ts`、`crawler/adapters/eje.ts`、`crawler/adapters/erguoto.ts`、`crawler/adapters/ez-laundry.ts`、`crawler/adapters/fatdfc.ts`、`crawler/adapters/fishcroissant.ts`、`crawler/adapters/full-food.ts`、`crawler/adapters/fun-way.ts`、`crawler/adapters/g100.ts`、`crawler/adapters/georgpeck.ts`、`crawler/adapters/giraffe.ts`、`crawler/adapters/gloryspa.ts`、`crawler/adapters/guiji-group.ts`、`crawler/adapters/hambdas.ts`、`crawler/adapters/hanju.ts`、`crawler/adapters/hechaloutea.ts`、`crawler/adapters/hellomosaandnasa.ts`、`crawler/adapters/hjl.ts`、`crawler/adapters/hochia203.ts`、`crawler/adapters/hongya.ts`、`crawler/adapters/hts2012.ts`、`crawler/adapters/hung-chu.ts`、`crawler/adapters/iceuna.ts`、`crawler/adapters/ikiwi-tea.ts`、`crawler/adapters/itsotea.ts`、`crawler/adapters/jaouyang.ts`、`crawler/adapters/je.ts`、`crawler/adapters/jhujian.ts`、`crawler/adapters/jourdeness.ts`、`crawler/adapters/justcuts.ts`、`crawler/adapters/justtea.ts`、`crawler/adapters/kebuke.ts`、`crawler/adapters/king-tea.ts`、`crawler/adapters/komeda.ts`、`crawler/adapters/kumon-km.ts`、`crawler/adapters/kungfutea.ts`、`crawler/adapters/kxpilates.ts`、`crawler/adapters/lanxianting.ts`、`crawler/adapters/laoo-coffee.ts`、`crawler/adapters/laputou.ts`、`crawler/adapters/laya.ts`、`crawler/adapters/libaispicy.ts`、`crawler/adapters/liketeashop.ts`、`crawler/adapters/long2001.ts`、`crawler/adapters/longhoramen.ts`、`crawler/adapters/louisa.ts`、`crawler/adapters/macc.ts`、`crawler/adapters/macutea.ts`、`crawler/adapters/magicbubble-laundry.ts`、`crawler/adapters/maodaxian.ts`、`crawler/adapters/mazuvillage.ts`、`crawler/adapters/mehercafe.ts`、`crawler/adapters/mej.ts`、`crawler/adapters/mi-zhuan.ts`、`crawler/adapters/mk-coffee.ts`、`crawler/adapters/morewarm.ts`、`crawler/adapters/morningchicken.ts`、`crawler/adapters/mpmmath.ts`、`crawler/adapters/my-hito.ts`、`crawler/adapters/myhotpot.ts`、`crawler/adapters/nantaiwan.ts`、`crawler/adapters/oban.ts`、`crawler/adapters/ohoh-yes.ts`、`crawler/adapters/okmart.ts`、`crawler/adapters/oldgod.ts`、`crawler/adapters/onenjoy.ts`、`crawler/adapters/onewonton.ts`、`crawler/adapters/onezotea.ts`、`crawler/adapters/oninoodle68.ts`、`crawler/adapters/oopsfoody.ts`、`crawler/adapters/perfectlife-teashop.ts`、`crawler/adapters/peterlai.ts`、`crawler/adapters/pigbusy.ts`、`crawler/adapters/pizzarock.ts`、`crawler/adapters/presotea.ts`、`crawler/adapters/qburger.ts`、`crawler/adapters/redorange-brunch.ts`、`crawler/adapters/redorange-fire.ts`、`crawler/adapters/royalelite.ts`、`crawler/adapters/ruby.ts`、`crawler/adapters/sdc.ts`、`crawler/adapters/seefa.ts`、`crawler/adapters/sesamevillage.ts`、`crawler/adapters/seven-eleven.ts`、`crawler/adapters/shangyulin.ts`、`crawler/adapters/shihshennew.ts`、`crawler/adapters/shiyicage.ts`、`crawler/adapters/simplemartretail.ts`、`crawler/adapters/sinlisiang.ts`、`crawler/adapters/sisterwash.ts`、`crawler/adapters/snapfitness.ts`、`crawler/adapters/speedy-laundry.ts`、`crawler/adapters/spicyqueen.ts`、`crawler/adapters/sugoi-shabu-shabu.ts`、`crawler/adapters/suoyicoffee.ts`、`crawler/adapters/sweetydot.ts`、`crawler/adapters/t4.ts`、`crawler/adapters/tact.ts`、`crawler/adapters/taijaiochin.ts`、`crawler/adapters/taiwan7tea.ts`、`crawler/adapters/teamagichand.ts`、`crawler/adapters/teashop168.ts`、`crawler/adapters/teatop.ts`、`crawler/adapters/tengzhi.ts`、`crawler/adapters/tianshia.ts`、`crawler/adapters/tianxinfang.ts`、`crawler/adapters/tkkinc.ts`、`crawler/adapters/tomato-co.ts`、`crawler/adapters/tp-tea.ts`、`crawler/adapters/truewin2018.ts`、`crawler/adapters/tunjiang.ts`、`crawler/adapters/twjdg.ts`、`crawler/adapters/twjsp.ts`、`crawler/adapters/twopac.ts`、`crawler/adapters/u-wash.ts`、`crawler/adapters/wu-tau.ts`、`crawler/adapters/wuhuama.ts`、`crawler/adapters/xiaocunluwei.ts`、`crawler/adapters/yamahamusic.ts`、`crawler/adapters/yangguo.ts`、`crawler/adapters/yellowgirl.ts`、`crawler/adapters/yfct-malatang.ts`、`crawler/adapters/yglohas.ts`、`crawler/adapters/yihotpot.ts`、`crawler/adapters/yihuapalace.ts`、`crawler/adapters/yilexilaundry.ts`、`crawler/adapters/yuangi.ts`、`crawler/adapters/zhahun.ts`、`crawler/adapters/zhckuo.ts`
- [修改] `crawler/sourceSchema.ts`、`crawler/sources.ts` — 加 `adapter`;名單擴充到 179 個、補核對過的統編
- [修改] `lib/brands/constants.ts` — 新增 8 種產業(需求 11)
- [修改] `theme/default/assets.ts`、`theme/README.md` — 8 個新職業名和圖示對照(需求 11)
- [新增] 8 張職業圖示(需求 11):`public/theme/default/jobs/braised.webp`、`public/theme/default/jobs/bento.webp`、`public/theme/default/jobs/noodles.webp`、`public/theme/default/jobs/dessert.webp`、`public/theme/default/jobs/hotpot.webp`、`public/theme/default/jobs/education.webp`、`public/theme/default/jobs/beauty.webp`、`public/theme/default/jobs/fitness.webp`
- [修改] `app/globals.css`、`app/design/_components/tokens.ts` — 8 組職業色和對比檢查列(需求 11;只加列,不動 T-007 清單頁相關的檔)
- [修改] `data/brands.json` — 正式資料
- [新增] `data/geocode-cache.json` — 座標快取

測試、文件、展示:

- [新增] 爬蟲的單元測試(解析規則分批平行寫,每批一個測試檔):`tests/unit/crawler-store.test.ts`、`tests/unit/crawler-money.test.ts`、`tests/unit/crawler-urls.test.ts`、`tests/unit/crawler-robots.test.ts`、`tests/unit/crawler-html.test.ts`、`tests/unit/crawler-fetch.test.ts`、`tests/unit/crawler-company.test.ts`、`tests/unit/crawler-geocode.test.ts`、`tests/unit/crawler-run.test.ts`、`tests/unit/crawler-merge.test.ts`、`tests/unit/crawler-summary.test.ts`、`tests/unit/crawler-args.test.ts`、`tests/unit/crawler-adapters-a.test.ts`、`tests/unit/crawler-adapters-b.test.ts`、`tests/unit/crawler-adapters-c0.test.ts`、`tests/unit/crawler-adapters-c1.test.ts`、`tests/unit/crawler-adapters-c2.test.ts`、`tests/unit/crawler-adapters-c3.test.ts`、`tests/unit/crawler-adapters-c4.test.ts`、`tests/unit/crawler-adapters-c5.test.ts`、`tests/unit/crawler-adapters-c6.test.ts`、`tests/unit/crawler-adapters-c7.test.ts`、`tests/unit/crawler-adapters-c8.test.ts`、`tests/unit/crawler-adapters-c9.test.ts`
- [新增] `tests/unit/crawler-helpers.ts` — 假的抓網頁、查公司、轉座標(記呼叫次數)
- [新增] 每個品牌的最小 HTML 片段 179 個:`tests/fixtures/crawler/3good.html`、`tests/fixtures/crawler/8funyay.html`、`tests/fixtures/crawler/8yotea.html`、`tests/fixtures/crawler/all-red.html`、`tests/fixtures/crawler/alliance-laundry.html`、`tests/fixtures/crawler/aniceholiday.html`、`tests/fixtures/crawler/anytimefitness.html`、`tests/fixtures/crawler/apple203.html`、`tests/fixtures/crawler/applefriedchicken.html`、`tests/fixtures/crawler/austinenglish.html`、`tests/fixtures/crawler/ba-dou-yao.html`、`tests/fixtures/crawler/baoshen.html`、`tests/fixtures/crawler/baoximantou.html`、`tests/fixtures/crawler/barista.html`、`tests/fixtures/crawler/blackball.html`、`tests/fixtures/crawler/brianblacktea.html`、`tests/fixtures/crawler/cama.html`、`tests/fixtures/crawler/canthelp.html`、`tests/fixtures/crawler/chanung.html`、`tests/fixtures/crawler/chaorui.html`、`tests/fixtures/crawler/charmyfood.html`、`tests/fixtures/crawler/chatime.html`、`tests/fixtures/crawler/cheogajip.html`、`tests/fixtures/crawler/chickaron.html`、`tests/fixtures/crawler/chickilicious.html`、`tests/fixtures/crawler/chingshin.html`、`tests/fixtures/crawler/chiu-hsiang.html`、`tests/fixtures/crawler/choucook.html`、`tests/fixtures/crawler/chuan-niu.html`、`tests/fixtures/crawler/chuanci.html`、`tests/fixtures/crawler/chuanzueisiang.html`、`tests/fixtures/crawler/chun8888.html`、`tests/fixtures/crawler/ciaowin.html`、`tests/fixtures/crawler/cityburger.html`、`tests/fixtures/crawler/citywash.html`、`tests/fixtures/crawler/clwfoods.html`、`tests/fixtures/crawler/coffeexcoffee.html`、`tests/fixtures/crawler/comebuy2002.html`、`tests/fixtures/crawler/cometrue-coffee.html`、`tests/fixtures/crawler/cpfc2001.html`、`tests/fixtures/crawler/curves.html`、`tests/fixtures/crawler/damingtea.html`、`tests/fixtures/crawler/dannykids.html`、`tests/fixtures/crawler/daruton.html`、`tests/fixtures/crawler/daydaydrinks1.html`、`tests/fixtures/crawler/dayungs.html`、`tests/fixtures/crawler/devil-df.html`、`tests/fixtures/crawler/dicos.html`、`tests/fixtures/crawler/dongcheng-men.html`、`tests/fixtures/crawler/donutes.html`、`tests/fixtures/crawler/eagletw.html`、`tests/fixtures/crawler/eje.html`、`tests/fixtures/crawler/erguoto.html`、`tests/fixtures/crawler/ez-laundry.html`、`tests/fixtures/crawler/fatdfc.html`、`tests/fixtures/crawler/fishcroissant.html`、`tests/fixtures/crawler/full-food.html`、`tests/fixtures/crawler/fun-way.html`、`tests/fixtures/crawler/g100.html`、`tests/fixtures/crawler/georgpeck.html`、`tests/fixtures/crawler/giraffe.html`、`tests/fixtures/crawler/gloryspa.html`、`tests/fixtures/crawler/guiji-group.html`、`tests/fixtures/crawler/hambdas.html`、`tests/fixtures/crawler/hanju.html`、`tests/fixtures/crawler/hechaloutea.html`、`tests/fixtures/crawler/hellomosaandnasa.html`、`tests/fixtures/crawler/hjl.html`、`tests/fixtures/crawler/hochia203.html`、`tests/fixtures/crawler/hongya.html`、`tests/fixtures/crawler/hts2012.html`、`tests/fixtures/crawler/hung-chu.html`、`tests/fixtures/crawler/iceuna.html`、`tests/fixtures/crawler/ikiwi-tea.html`、`tests/fixtures/crawler/itsotea.html`、`tests/fixtures/crawler/jaouyang.html`、`tests/fixtures/crawler/je.html`、`tests/fixtures/crawler/jhujian.html`、`tests/fixtures/crawler/jourdeness.html`、`tests/fixtures/crawler/justcuts.html`、`tests/fixtures/crawler/justtea.html`、`tests/fixtures/crawler/kebuke.html`、`tests/fixtures/crawler/king-tea.html`、`tests/fixtures/crawler/komeda.html`、`tests/fixtures/crawler/kumon-km.html`、`tests/fixtures/crawler/kungfutea.html`、`tests/fixtures/crawler/kxpilates.html`、`tests/fixtures/crawler/lanxianting.html`、`tests/fixtures/crawler/laoo-coffee.html`、`tests/fixtures/crawler/laputou.html`、`tests/fixtures/crawler/laya.html`、`tests/fixtures/crawler/libaispicy.html`、`tests/fixtures/crawler/liketeashop.html`、`tests/fixtures/crawler/long2001.html`、`tests/fixtures/crawler/longhoramen.html`、`tests/fixtures/crawler/louisa.html`、`tests/fixtures/crawler/macc.html`、`tests/fixtures/crawler/macutea.html`、`tests/fixtures/crawler/magicbubble-laundry.html`、`tests/fixtures/crawler/maodaxian.html`、`tests/fixtures/crawler/mazuvillage.html`、`tests/fixtures/crawler/mehercafe.html`、`tests/fixtures/crawler/mej.html`、`tests/fixtures/crawler/mi-zhuan.html`、`tests/fixtures/crawler/mk-coffee.html`、`tests/fixtures/crawler/morewarm.html`、`tests/fixtures/crawler/morningchicken.html`、`tests/fixtures/crawler/mpmmath.html`、`tests/fixtures/crawler/my-hito.html`、`tests/fixtures/crawler/myhotpot.html`、`tests/fixtures/crawler/nantaiwan.html`、`tests/fixtures/crawler/oban.html`、`tests/fixtures/crawler/ohoh-yes.html`、`tests/fixtures/crawler/okmart.html`、`tests/fixtures/crawler/oldgod.html`、`tests/fixtures/crawler/onenjoy.html`、`tests/fixtures/crawler/onewonton.html`、`tests/fixtures/crawler/onezotea.html`、`tests/fixtures/crawler/oninoodle68.html`、`tests/fixtures/crawler/oopsfoody.html`、`tests/fixtures/crawler/perfectlife-teashop.html`、`tests/fixtures/crawler/peterlai.html`、`tests/fixtures/crawler/pigbusy.html`、`tests/fixtures/crawler/pizzarock.html`、`tests/fixtures/crawler/presotea.html`、`tests/fixtures/crawler/qburger.html`、`tests/fixtures/crawler/redorange-brunch.html`、`tests/fixtures/crawler/redorange-fire.html`、`tests/fixtures/crawler/royalelite.html`、`tests/fixtures/crawler/ruby.html`、`tests/fixtures/crawler/sdc.html`、`tests/fixtures/crawler/seefa.html`、`tests/fixtures/crawler/sesamevillage.html`、`tests/fixtures/crawler/seven-eleven.html`、`tests/fixtures/crawler/shangyulin.html`、`tests/fixtures/crawler/shihshennew.html`、`tests/fixtures/crawler/shiyicage.html`、`tests/fixtures/crawler/simplemartretail.html`、`tests/fixtures/crawler/sinlisiang.html`、`tests/fixtures/crawler/sisterwash.html`、`tests/fixtures/crawler/snapfitness.html`、`tests/fixtures/crawler/speedy-laundry.html`、`tests/fixtures/crawler/spicyqueen.html`、`tests/fixtures/crawler/sugoi-shabu-shabu.html`、`tests/fixtures/crawler/suoyicoffee.html`、`tests/fixtures/crawler/sweetydot.html`、`tests/fixtures/crawler/t4.html`、`tests/fixtures/crawler/tact.html`、`tests/fixtures/crawler/taijaiochin.html`、`tests/fixtures/crawler/taiwan7tea.html`、`tests/fixtures/crawler/teamagichand.html`、`tests/fixtures/crawler/teashop168.html`、`tests/fixtures/crawler/teatop.html`、`tests/fixtures/crawler/tengzhi.html`、`tests/fixtures/crawler/tianshia.html`、`tests/fixtures/crawler/tianxinfang.html`、`tests/fixtures/crawler/tkkinc.html`、`tests/fixtures/crawler/tomato-co.html`、`tests/fixtures/crawler/tp-tea.html`、`tests/fixtures/crawler/truewin2018.html`、`tests/fixtures/crawler/tunjiang.html`、`tests/fixtures/crawler/twjdg.html`、`tests/fixtures/crawler/twjsp.html`、`tests/fixtures/crawler/twopac.html`、`tests/fixtures/crawler/u-wash.html`、`tests/fixtures/crawler/wu-tau.html`、`tests/fixtures/crawler/wuhuama.html`、`tests/fixtures/crawler/xiaocunluwei.html`、`tests/fixtures/crawler/yamahamusic.html`、`tests/fixtures/crawler/yangguo.html`、`tests/fixtures/crawler/yellowgirl.html`、`tests/fixtures/crawler/yfct-malatang.html`、`tests/fixtures/crawler/yglohas.html`、`tests/fixtures/crawler/yihotpot.html`、`tests/fixtures/crawler/yihuapalace.html`、`tests/fixtures/crawler/yilexilaundry.html`、`tests/fixtures/crawler/yuangi.html`、`tests/fixtures/crawler/zhahun.html`、`tests/fixtures/crawler/zhckuo.html`
- [修改] `tests/unit/theme.test.ts`、`tests/unit/brands-schema.test.ts`、`data/fixtures/brands.sample.json` — 產業從 10 種變 18 種(需求 11)
- [修改] `tests/e2e/list.spec.ts` — 合進 dev(T-007)後,範例資料多了 8 個新產業品牌,四種排序的預期清單從 11 個改成 19 個(照 T-007 的排序規則人工排)
- [新增] `tests/raw-imports.d.ts` — 讓 TypeScript 認得 `*.html?raw`(測試用 Vitest 的 `?raw` 讀片段,不用 `fs`,符合 lint)
- [修改] `tests/unit/load-brands.test.ts` — ACT-11 正式檔從「0 個品牌」改成「至少 1 個品牌」(T-003 寫死舊行為,使用者 2026-12-10 同意改)
- [修改] `docs/brand-survey.md` — 拿掉的品牌和原因、擴充結果
- [修改] `docs/product.md` — 品牌目標和產業數(使用者 2026-12-11 決定)
- [修改] `tests/unit/crawler-sources.test.ts` — `valid` 補 `adapter`、每個品牌都有 `adapter`、ERR-05 拆兩案
- [修改] `docs/architecture.md`、`docs/tech-v1.md`、`crawler/README.md`、`tests/README.md`、`data/README.md`、`scripts/README.md`
- [修改] `plan/T-006-plan.md`、`plan/T-006-review.md`
- [新增] 擴充二:`crawler/fees.ts`、`tests/unit/crawler-fees.test.ts`、`tests/unit/crawler-fee-pages.test.ts`、`tests/e2e/fees.spec.ts`、`tests/fixtures/brands/v1.json`
- [新增] 費用頁解析規則 13 個:`crawler/feePages/austinenglish.ts`、`crawler/feePages/chingshin.ts`、`crawler/feePages/eje.ts`、`crawler/feePages/giraffe.ts`、`crawler/feePages/jaouyang.ts`、`crawler/feePages/kumon-km.ts`、`crawler/feePages/okmart.ts`、`crawler/feePages/seven-eleven.ts`、`crawler/feePages/simplemartretail.ts`、`crawler/feePages/teashop168.ts`、`crawler/feePages/tomato-co.ts`、`crawler/feePages/wu-tau.ts`、`crawler/feePages/yilexilaundry.ts`
- [新增] 費用頁片段 13 個:`tests/fixtures/crawler/fee-austinenglish.html`、`tests/fixtures/crawler/fee-chingshin.html`、`tests/fixtures/crawler/fee-eje.html`、`tests/fixtures/crawler/fee-giraffe.html`、`tests/fixtures/crawler/fee-jaouyang.html`、`tests/fixtures/crawler/fee-kumon-km.html`、`tests/fixtures/crawler/fee-okmart.html`、`tests/fixtures/crawler/fee-seven-eleven.html`、`tests/fixtures/crawler/fee-simplemartretail.html`、`tests/fixtures/crawler/fee-teashop168.html`、`tests/fixtures/crawler/fee-tomato-co.html`、`tests/fixtures/crawler/fee-wu-tau.html`、`tests/fixtures/crawler/fee-yilexilaundry.html`
- [修改] 擴充二:`lib/brands/schema.ts`、`lib/brands/types.ts`、`lib/brands/format.ts`、`lib/brands/README.md`、`crawler/types.ts`、`crawler/money.ts`、`crawler/run.ts`、`crawler/store.ts`、`crawler/summary.ts`、`crawler/main.ts`、`crawler/config.ts`、`crawler/sourceSchema.ts`、`crawler/adapters/baoximantou.ts`、`app/_components/brand/BrandDetail.tsx`、`theme/types.ts`、`theme/default/copy.ts`、`tests/unit/brand-builder.ts`、`tests/unit/brands-derive.test.ts`、`tests/unit/brands-format.test.ts`、`tests/unit/crawler-merge.test.ts`、`tests/unit/crawler-summary.test.ts`、`tests/unit/crawler-store.test.ts`、`tests/unit/crawler-run.test.ts`、`tests/unit/crawler-money.test.ts`、`tests/unit/crawler-adapters-c8.test.ts`、`tests/unit/load-brands.test.ts`、`.claude/launch.json`(多一組 3016 埠的本機網站設定)
- [修改] 擴充二連帶:`tests/e2e/list.spec.ts`(範例資料加 `sample-image`,四種排序預期補上它)、`crawler/adapters/cpfc2001.ts`、`crawler/adapters/u-wash.ts`、`crawler/adapters/yellowgirl.ts`(金額型別改 `MoneyValue`)、`crawler/adapters/cityburger.ts`、`tests/unit/crawler-adapters-c1.test.ts`、`tests/fixtures/crawler/cityburger.html`(主品牌方案 109 萬)、`tests/unit/brands-schema.test.ts`、`tests/unit/crawler-sources.test.ts`、`crawler/html.ts`(`cellsAfter` 共用)、`data/fixtures/brands.sample.json`、`data/README.md`、`tests/README.md`、`app/_components/brand/README.md`、`docs/tech-v1.md`、`docs/architecture.md`、`docs/brand-survey.md`、`crawler/README.md`
- [修改] 清單頁捲動(使用者 2026-12-11 要求,不在單的需求內):`app/_components/list/ListScreen.tsx`(電腦版高度扣掉頂欄和頁尾,篩選和表格各自捲動)、`app/_components/list/BrandTable.tsx`(表格自己捲、標題列固定)、`app/_components/list/README.md`、`tests/e2e/list-scroll.spec.ts`
- [新增]／[修改] 清單頁讀到網址不重建(PR CI 失敗修正,使用者 2026-12-11 選「讀到網址後只更新篩選」):`app/_components/SearchParamsReader.tsx`(新增)、`app/_components/list/ListView.tsx`、`app/_components/list/ListScreen.tsx`(`urlReady`、第一次讀到網址帶入搜尋字、`data-url-ready`)、`app/_components/filters/useFilterUrl.ts`、`app/_components/brand/useBrandUrl.ts`、三個資料夾 README、`docs/tech-v1.md`、`docs/architecture.md`、`tests/e2e/list.spec.ts`(`gotoList` 等就緒;拿掉無效的等待)、`tests/e2e/list-scroll.spec.ts`(表格不重建)

## 測試項目

標「自動」的寫成 Vitest 單元測試(抓網頁、查公司、轉座標用假的,轉址和大小、逾時用本機起的 `node:http` 伺服器);標「手動」的是在使用者電腦實跑 `npm run crawl`,佐證是終端機輸出和 `git diff data/`。

### 介面(UI)

- [x] **UI-01** 摘要看得到需求 8 的每一項(AC-9)【自動＋手動】 — ✅ `crawler-summary.test.ts` 通過;實跑摘要印出各品牌結果、過時的品牌、有變化的品牌、新出現或改變的網址、被丟掉的連結五段;佐證:實跑終端機輸出(2026-12-11)
  - 前置:自動:上次資料 3 個品牌 a、b、c;這次 a 成功且 `formUrl` 換了網址、b 解析失敗、c 成功但表單連結在別的網域;新增品牌 d 成功。手動:實跑全部品牌的終端機輸出
  - 預期:摘要有 5 段標題「各品牌結果」「過時的品牌」「有變化的品牌」「新出現或改變的網址」「被丟掉的連結」;a 列在有變化和網址改變;b 列 `PARSE_FAILED` 和過時;c 的被丟掉連結列出完整網址;d 列在新出現的網址
  - 判斷:`formatSummary` 輸出用 `toContain` 逐項比對品牌 id、錯誤代碼、網址字串
  - 佐證:測試輸出;實跑終端機輸出全文存進 plan 備註

### 狀態(STATE)

- [x] **STATE-01** 單一品牌解析失敗 → 保留上次、標過時,其他照常(AC-2)【自動】 — ✅ 自動測試通過;實跑:故意讓清心福全回 PARSE_FAILED,資料除了 freshness 以外完全相同,freshness 變 `stale`/PARSE_FAILED;佐證:實跑終端機輸出(2026-12-11)
  - 前置:上次資料 a、b、c 都 `fresh`;假的 b 解析規則回 `PARSE_FAILED`
  - 預期:b 的資料跟上次一樣,`freshness` 是 `{ status: "stale", since: <這次時間>, reason: "PARSE_FAILED" }`;a、c 的 `source.fetchedAt` 是這次時間、`fresh`
  - 判斷:b 除了 `freshness` 外用 `toEqual` 比上次;a、c 的 `fetchedAt` 等於注入的現在時間
  - 佐證:測試輸出
- [x] **STATE-02** 全部品牌都失敗(斷網)→ 每個都保留、資料檔不變空(AC-3)【自動】 — ✅ `crawler-merge`、`crawler-run` 測試通過;佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:上次資料 3 個品牌;假的抓網頁一律丟 `TypeError: fetch failed`
  - 預期:寫出的資料仍有 3 個品牌,全部 `stale`、`reason: "HTTP_FAILED"`
  - 判斷:`brands.length === 3`;每個 `freshness.status === "stale"`
  - 佐證:測試輸出
- [x] **STATE-03** 抓得到但解析出來全空 → 當失敗(AC-3b)【自動】 — ✅ 測試通過;實跑時 9 個品牌回「解析出來的欄位全部是空的」被當失敗;佐證:實跑終端機輸出(2026-12-11)
  - 前置:上次有 a;假的 a 解析規則回 `status: "ok"`,但費用空物件、門市數兩個 `null`、坪數 `null`、說明會空陣列、聯絡方式全 `null`、總部地址和公司名 `null`
  - 預期:a 保留上次資料、`stale`、`reason: "PARSE_FAILED"`
  - 判斷:`toEqual` 比上次資料(`freshness` 除外)
  - 佐證:測試輸出
- [x] **STATE-04** 已經過時的品牌再失敗 → `since` 不變;再成功 → 回到 `fresh`(技術設計「狀態」)【自動】 — ✅ `crawler-merge.test.ts` 通過;實跑:清心福全還原規則再跑一次,回到 `fresh`;佐證:實跑終端機輸出(2026-12-11)
  - 前置:上次 a 是 `stale`、`since: "2026-12-01T00:00:00Z"`
  - 預期:這次失敗 → `since` 還是 `2026-12-01T00:00:00Z`;下一次成功 → `{ status: "fresh" }`
  - 判斷:比 `since` 字串相等;比 `freshness` `toEqual`
  - 佐證:測試輸出
- [x] **STATE-05** 從名單拿掉的品牌,資料檔也拿掉(AC-7)【自動＋手動】 — ✅ 測試通過;實跑:暫時從名單拿掉可不可,跑 `--only chingshin` 後資料檔 109→108、沒有 kebuke;還原後重抓回到 109;佐證:實跑終端機輸出(2026-12-11)
  - 前置:自動:上次有 a、b、c,名單只剩 a、c。手動:暫時從 `crawler/sources.ts` 註解掉一個品牌跑 `npm run crawl -- --only <另一個品牌>`,看完還原
  - 預期:資料檔沒有 b
  - 判斷:`brands.map(b => b.id)` 等於 `["a", "c"]`;手動:`git diff data/brands.json` 看到該品牌整筆被刪
  - 佐證:測試輸出;終端機輸出和 diff
- [x] **STATE-06** 整份驗證不過 → 不寫檔、顯示失敗(需求 6)【自動,`tests/unit/crawler-store.test.ts`】 — ✅ `crawler-store.test.ts` 通過;佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:路徑 `join(os.tmpdir(), \`t006-${randomUUID()}.json\`)`;先用 `writeBrandsFile` 寫一份合格檔(`makeFile` 造 1 個品牌 a),再傳一份 `brands[0].franchiseUrl = "http://www.brand.com.tw/"` 的檔給它(模擬程式寫錯)
  - 預期:第二次回 `{ status: "error" }`,訊息含 `brands[0](id: a).franchiseUrl`
  - 判斷:再用 `readPrevious(同一路徑)` 讀回來,`toEqual` 第一次寫的內容
  - 佐證:測試輸出

### 行為(ACT)

- [x] **ACT-01** 本機跑全部品牌 → 資料檔更新、日期是今天、印摘要(AC-1)【手動】 — ✅ 實跑 `npm run crawl`:179 個品牌跑完,`generatedAt` 是 2026-12-11,印出摘要,寫入 data/brands.json;佐證:實跑終端機輸出(2026-12-11)
  - 前置:`nvm use`(Node 22.15 以上);`data/brands.json` 是空清單
  - 步驟:1. `npm run crawl` 2. 看終端機 3. `git diff --stat data/`
  - 預期:1. 跑完約 1 小時內(單的規格) 2. 印出摘要 5 段 3. `data/brands.json` 有品牌,資料日期是今天
  - 判斷:`formatDate(generatedAt)`(`lib/brands/format.ts`,台灣時間)等於執行當天;品牌數 = 摘要裡「成功」的數量
  - 佐證:終端機輸出、`git diff --stat`、`node -e` 印 `generatedAt` 和品牌數
- [x] **ACT-02** `--only` 只抓 1 個品牌,其他完全不變(AC-1b)【自動＋手動】 — ✅ 測試通過;實跑 `--only chingshin`:109 個品牌只有 chingshin 不同(只差抓取時間),順序相同;佐證:實跑終端機輸出(2026-12-11)
  - 前置:ACT-01 跑完並 commit 之前先複製一份 `data/brands.json` 到暫存資料夾
  - 步驟:1. `npm run crawl -- --only chingshin` 2. 用腳本比對新舊兩份
  - 預期:只有 `chingshin` 的 `source.fetchedAt` 改變;其他品牌整筆 `JSON.stringify` 相同
  - 判斷:逐品牌比字串;自動測試同樣比 `toEqual`
  - 佐證:比對腳本輸出
- [x] **ACT-03** 解析規則故意失敗的實跑(AC-2)【手動】 — ✅ 實跑:清心福全規則改成回 PARSE_FAILED(弄壞驗證),摘要印 `chingshin 失敗 PARSE_FAILED`,資料保留並標過時;已還原;佐證:實跑終端機輸出(2026-12-11)
  - 前置:ACT-01 之後;暫時把某品牌解析規則改成固定回 `PARSE_FAILED`(加註 `// 弄壞驗證`),跑完還原
  - 步驟:1. `npm run crawl -- --only <該品牌>`
  - 預期:摘要列該品牌 `PARSE_FAILED`、過時;資料檔該品牌 `freshness.status` 是 `stale`,其他欄位跟上次一樣
  - 判斷:`git diff data/brands.json` 除了 `generatedAt`,只動到該品牌的 `freshness`
  - 佐證:終端機輸出和 diff
- [x] **ACT-04** 間隔和 User-Agent(需求 3)【自動】 — ✅ `crawler-fetch.test.ts` 通過;實跑開頭印「同一個網站間隔至少 10 秒」;佐證:實跑終端機輸出(2026-12-11)
  - 前置:假的時鐘和 `sleep`;同一網站連續兩個請求;robots `Crawl-delay: 20`
  - 預期:沒有 `Crawl-delay` 時等 10000 毫秒;有 20 時等 20000 毫秒;不同網站不用等;每個請求的 `User-Agent` 等於 `USER_AGENT`
  - 判斷:記錄 `sleep` 收到的毫秒數相等;本機伺服器收到的標頭字串相等
  - 佐證:測試輸出
- [x] **ACT-05** 手動座標優先(需求 5)【自動】 — ✅ `crawler-run.test.ts` 通過;佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:名單 a 有 `hqOverride`,假的轉座標記呼叫次數
  - 預期:a 的地點用 `hqOverride` 的地址和經緯度,轉座標被呼叫 0 次
  - 判斷:呼叫次數 `=== 0`;經緯度相等
  - 佐證:測試輸出
- [x] **ACT-06** 同一個地址第二次跑不再呼叫 Nominatim(AC-8)【自動＋手動】 — ✅ 測試通過;實跑 `--only chingshin` 印「轉座標:查 0 筆、快取 1 筆」;佐證:實跑終端機輸出(2026-12-11)
  - 前置:自動:假的 Nominatim 記呼叫次數,快取先空。手動:ACT-01 跑完後再跑 `npm run crawl -- --only <有地址的品牌>`
  - 預期:第一次呼叫 ≥1 次並寫進快取;第二次 0 次
  - 判斷:呼叫次數;手動看摘要最後的「轉座標:查 N 筆、快取 M 筆」N 為 0
  - 佐證:測試輸出;終端機輸出
- [x] **ACT-07** 政府資料補公司名和地址,不讀負責人(需求 1、規格安全)【自動】 — ✅ `crawler-company`、`crawler-run` 測試通過;實跑 98 個有統編的品牌用政府資料補公司名和地址;佐證:實跑終端機輸出(2026-12-11)
  - 前置:假的政府 API 回試做時的欄位結構(含 `Responsible_Name: "王小明"`)
  - 預期:品牌 `company.name`、地址用回傳的;整份輸出 JSON 字串裡沒有「王小明」
  - 判斷:`JSON.stringify(brand)` 不含該字串
  - 佐證:測試輸出

### 異常與邊界(ERR)

- [x] **ERR-01** 回應超過 2 MB → `TOO_LARGE`(AC-6)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:本機伺服器兩案:(a) 帶 `Content-Length: 2097153` 回 2 MB + 1 位元組的 `text/html`;(b) 不帶長度、用分段傳輸(chunked)每段 64 KB 回到超過 2 MB
  - 預期:兩案 `fetchPage` 都回 `TOO_LARGE`
  - 判斷:錯誤代碼字串相等;另一條斷言 `MAX_RESPONSE_BYTES === 2 * 1024 * 1024`
  - 佐證:測試輸出
- [x] **ERR-02** 30 秒沒回 → `TIMEOUT`(AC-6)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:本機伺服器不回應;測試把逾時參數設 200 毫秒(正式值 30000 另一條斷言 `FETCH_TIMEOUT_MS === 30000`)
  - 預期:回 `TIMEOUT`
  - 判斷:錯誤代碼相等;常數相等
  - 佐證:測試輸出
- [x] **ERR-03** 轉址到別的網域 → `REDIRECTED_OFFSITE`,不收內容(AC-4)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:本機伺服器用 `http://127.0.0.1:<port>/` 請求,回 302 到 `http://localhost:<port>/`(主機名不同);伺服器記下每個請求的 `Host` 標頭
  - 預期:`fetchPage` 回 `REDIRECTED_OFFSITE`;經過 `runCrawl` 再合併:(a) 上次有這個品牌 → `stale`、`reason: "REDIRECTED_OFFSITE"`;(b) 上次沒有 → 不放進資料檔
  - 判斷:`Host` 等於 `localhost:<port>` 的請求數 `=== 0`;(a) `freshness` `toEqual`;(b) `brands` 不含該 id
  - 佐證:測試輸出
- [x] **ERR-04** 同網域轉址照常跟(防護不能擋太多)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:302 到同主機另一路徑
  - 預期:拿到最後頁面的內容
  - 判斷:內容字串相等
  - 佐證:測試輸出
- [x] **ERR-05** 表單連結在別的網域 → 欄位留空、摘要列出(AC-5)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:片段裡加盟表單連結是 `https://evil.example.com/form`,官網 `https://www.brand.com.tw/`
  - 預期:`contacts.formUrl` 是 `null`;摘要「被丟掉的連結」有 `https://evil.example.com/form`
  - 判斷:`toBeNull`;`toContain`
  - 佐證:測試輸出
- [x] **ERR-06** 連結不是 https(`javascript:`、`http:`)→ 丟掉(規格安全)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:`keepLink("javascript:alert(1)", base)`、`keepLink("http://www.brand.com.tw/x", base)`
  - 預期:都回 `null`;`https://lin.ee/abc` 和 `https://www.brand.com.tw/form` 保留
  - 判斷:回傳值相等
  - 佐證:測試輸出
- [x] **ERR-07** 回 403 → `HTTP_BLOCKED`,500 → `HTTP_FAILED`,不重試(需求 4、技術設計「出錯的情況」)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:本機伺服器分別回 403、500
  - 預期:代碼對;每個網址只收到 1 次請求
  - 判斷:請求次數 `=== 1`
  - 佐證:測試輸出
- [x] **ERR-08** 回應不是網頁 → `NOT_HTML`【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:`Content-Type: application/pdf`
  - 預期:回 `NOT_HTML`
  - 判斷:代碼相等
  - 佐證:測試輸出
- [x] **ERR-09** robots.txt 不允許、或讀不到 → 加盟頁不抓(需求 3)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:四案:robots `Disallow: /join`;robots 回 503;robots 回 404;robots 連不上(伺服器已關的埠)
  - 預期:前兩案回 `ROBOTS_DISALLOWED`、連不上回 `HTTP_FAILED`,三案加盟頁請求數 0;404 照抓
  - 判斷:請求數相等
  - 佐證:測試輸出
- [x] **ERR-10** 政府資料查不到或 API 失敗 → 不算失敗,統編留 `null`(技術設計「出錯的情況」)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:假的政府 API 回空陣列;另一案丟錯
  - 預期:品牌照常 `done`,`company.taxId` 是名單上的值(沒有就 `null`),地址用解析規則的
  - 判斷:`status === "done"`
  - 佐證:測試輸出
- [x] **ERR-11** 沒有地址或地址轉不出座標、也沒有手動座標 → `GEOCODE_FAILED`;沒有公司名 → `INVALID_RECORD`(技術設計「出錯的情況」)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:假的轉座標兩次都查不到;另一案政府資料和解析規則都沒有公司名
  - 預期:分別 `failed(GEOCODE_FAILED)`、`failed(INVALID_RECORD)`;上次沒有就不放進資料檔
  - 判斷:代碼相等;`brands` 不含該 id
  - 佐證:測試輸出
- [x] **ERR-12** 上次的資料檔壞掉或不見 → 當第一次跑,只放成功的(技術設計「出錯的情況」)【自動,`tests/unit/crawler-store.test.ts`】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:路徑指到既有的 `tests/fixtures/brands/not-json.json`;另一案指到 `os.tmpdir()` 下不存在的隨機檔名
  - 預期:`readPrevious` 回空品牌清單;摘要有一行「上次的資料檔讀不到,當成第一次跑」
  - 判斷:`toContain`
  - 佐證:測試輸出
- [x] **ERR-13** `--only` 給錯 → 不抓、結束碼 1(需求 7)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
  - 前置:`parseArgs(["--only", "nope"], 名單 id)`;`parseArgs(["--only"], …)`;`parseArgs(["--only", "a", "--only", "b"], …)`;`parseArgs(["--help"], …)`
  - 預期:依序回「名單裡沒有這個品牌:nope」「--only 後面要接品牌 id」「--only 只能給一個品牌」「不認得的參數:--help」
  - 判斷:訊息字串相等
  - 佐證:測試輸出
- [x] **ERR-14** Node 版本太舊 → 清楚的提示(作法 1)【手動】 — ✅ 實跑:Node 20.20.2 執行 `npm run crawl` 印「爬蟲要 Node 22.18 以上,先跑 nvm use」;佐證:實跑終端機輸出(2026-12-11)
  - 前置:`nvm use 20`
  - 步驟:`npm run crawl`;再 `nvm use 22` 跑 `node --import ./scripts/ts-loader.mjs crawler/main.ts --only nope`
  - 預期:Node 20 印「爬蟲要 Node 22.18 以上,先跑 nvm use」,結束碼 1;Node 22 印「名單裡沒有這個品牌:nope」、結束碼 1,沒有 `MODULE_TYPELESS_PACKAGE_JSON` 警告
  - 判斷:輸出字串相等;`echo $?` 是 1
  - 佐證:終端機輸出
- [x] **ERR-15** 新套件沒有已知漏洞(規格安全)【自動】 — ✅ `npm audit --audit-level=moderate`:found 0 vulnerabilities;佐證:實跑終端機輸出(2026-12-11)
  - 步驟:`npm run audit`
  - 預期:`found 0 vulnerabilities`
  - 佐證:指令輸出
- [x] **ERR-16** `crawler/` 引用畫面層、共用元件、主題素材會被 lint 擋(單備註)【手動,弄壞驗證】 — ✅ 弄壞驗證:暫時在 crawler/ 引用 `@/theme/default/assets`、`@/components/ui/button`、`@/app/page`,eslint 三個都報 no-restricted-imports;已刪除暫存檔;佐證:實跑終端機輸出(2026-12-11)
  - 前置:暫時在 `crawler/` 放一個檔,分別 `import` `@/app/layout`、`@/components/ui/Button`、`@/theme`、`../app/layout`
  - 預期:`npx eslint crawler/` 每個都報 `no-restricted-imports`;刪掉暫時檔後 lint 通過
  - 判斷:錯誤行數 = 4
  - 佐證:指令輸出
- [x] **ERR-17** `crawler/` 只當型別用的 import 沒寫 `type` 會被 lint 擋(作法 3)【手動,弄壞驗證】 — ✅ 弄壞驗證:暫時在 crawler/ 寫 `import { BrandAdapter }`,eslint 報 consistent-type-imports;已刪除暫存檔;佐證:實跑終端機輸出(2026-12-11)
  - 前置:暫時在 `crawler/` 放一個檔 `import { Brand } from "@/lib/brands/types"` 只當型別用
  - 預期:`npx eslint crawler/` 報 `@typescript-eslint/consistent-type-imports`;刪掉後通過
  - 判斷:錯誤行數 = 1
  - 佐證:指令輸出

### 單元(UNIT,AC-10)

- [x] **UNIT-01** 金額整理(AC-10)【自動】:「80 萬」→ min 800000、max 800000;「80～120 萬」「80-120萬」→ 800000／1200000;「35 萬起」→ 350000／null;「最高 120 萬」→ null／1200000;「8,000 元」→ 8000／8000;「每月 3,000 元」→ period `monthly`;「洽詢」「另議」→ null／null 原文保留;「NT$800,000」→ 800000;「1.5 萬」→ 15000 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-02** 網域檢查(AC-10)【自動】:`www.brand.com.tw` 和 `brand.com.tw` 同網域;`shop.brand.com.tw` 算官網子網域;`brand.com.tw.evil.com` 不同;`line.me`、`lin.ee` 的子網域允許 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-03** robots 解析(AC-10)【自動】:最長前綴、同長 Allow 勝、`*` 和本站 UA 群組、`Crawl-delay` 取值、空檔允許 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-04** HTML 工具(AC-10)【自動】:`<script>`、`<style>` 的字不出現在 `textOf`;`&amp;` 這類字元還原;`linksOf` 只回 `href` — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-05** 每個品牌的解析規則(AC-10)【自動】:一個品牌一條,各用 `tests/fixtures/crawler/<id>.html` 片段;預期值寫死在測試(從片段人工讀出來的金額、門市數、連結),逐欄 `toEqual`;片段裡的手機號碼不會出現在結果 — ✅ 179 個品牌各一條(含新品牌 c0～c9 測試檔),全部通過;佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-06** 名單每筆都有 `adapter` 而且是函式(AC-10)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-07** 政府資料:用統編、用公司名兩種查法組出的網址正確;回傳只取三個欄位(AC-10)【自動】 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-08** 地址正規化(AC-10)【自動】:「臺中市北區錦村里南京東路2段17號1樓」→ 縣市「臺中市」、`street` 「17 南京東路二段」;「台北市中山區民權東路3段4號地下一層之1」→「臺北市」、「4 民權東路三段」;「新北市林口區東明一街101號(1樓)」→「101 東明一街」、區「林口區」;「40201臺中市北區南京東路2段17號」「台灣臺北市中山區中山北路2段61號」開頭能去掉;沒有門牌只回路名;對不到縣市回 `null` — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-09** 合併規則(AC-10)【自動】:STATE-01～05 以外,`--only` 時名單上其他品牌原樣(含 `freshness`)、輸出照名單順序 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)
- [x] **UNIT-10** 摘要比對(AC-10)【自動】:只有 `source.fetchedAt` 不同不算「有變化」;`franchiseUrl` 改了列在網址改變 — ✅ 對應的自動測試通過(`npm run check` 462 條全過);佐證:`npm run check` 測試輸出(462 條全過,2026-12-11)

### 防呆對照

- 輸入(品牌名單格式照 T-003):`brandSourcesSchema` 驗證,加 `adapter` 必填 → UNIT-06
- 資料量(名單品牌,約 1 小時內):依序抓、同網站間隔 10 秒、不同網站不等 → ACT-01、ACT-04
- 狀態與流程 → STATE-01～STATE-06
- 錯誤 → ERR-01～ERR-13、ERR-17
- 權限:不適用
- 安全(不收個資、不繞過防爬、不需要金鑰):不讀負責人、手機號碼丟掉 → ACT-07、UNIT-05;403 不重試、robots 不允許不抓 → ERR-07、ERR-09;連結只收 https 和允許網域 → ERR-05、ERR-06;沒有任何金鑰 → 作法 4 的設定沒有金鑰欄位

- [x] **EXP-01** 實跑全部品牌 → 資料檔至少 100 個品牌(AC-11)【手動】 — ✅ 審查修改後第三次全量實跑(清空座標快取)資料檔 113 個;佐證:實跑終端機輸出和 `node -e` 品牌數(2026-12-11)
  - 步驟:`npm run crawl`;`node -e` 印 `data/brands.json` 品牌數
  - 判斷:品牌數 ≥ 100
- [x] **EXP-02** 新增的 8 種產業各至少 1 個品牌、每個產業不超過 80 個(AC-12)【自動＋手動】 — ✅ 第三次實跑資料:滷味 6、便當自助餐 3、麵食 8、甜點烘焙 4、火鍋 7、補習教育 12、美容美髮 2、健身 1;最多的飲料 23 個,都不超過 80;佐證:`node -e` 依產業統計資料檔、`crawler-sources.test.ts` 通過
  - 自動:`tests/unit/crawler-sources.test.ts` 加一條:名單上每個產業 ≤ 80 個、新增 8 種各 ≥ 1 個
  - 手動:實跑後用 `node -e` 依產業數資料檔的品牌數,新 8 種各 ≥ 1、全部 ≤ 80
- [x] **EXP-03** 每個產業都有職業名、圖示、顏色(AC-13)【自動】 — ✅ 18 種產業都有職業名、圖示、顏色;佐證:`theme.test.ts` 通過、`design.spec.ts` 素材規格和對比通過
  - `tests/unit/theme.test.ts` 既有的逐一檢查,產業數改 18;e2e `design.spec.ts` 既有的素材規格和對比會涵蓋新圖示和顏色

### 擴充二(費用頁、費用來源、費用說明)

- [x] **UNIT-11** 資料格式【自動,`tests/unit/brands-schema.test.ts`】:前置 範例品牌;① 費用沒有 `source` → 驗證不過 ② `source.url` 是 `http:` → 不過 ③ `feeNote.status` 不是四種之一 → 不過 ④ `contact` 且 `text` 為 null → 不過 ⑤ 四種狀態各一筆合法 → 通過(AC-15) — ✅ `brands-schema.test.ts` 兩條 UNIT-11 通過(缺來源、http 來源、來源種類不對、洽詢沒原文、狀態不對、沒有費用說明都擋下;四種狀態合法);佐證:`npm run check` 521 條全過(2026-12-11)
- [x] **UNIT-12** 費用頁解析規則【自動,`tests/unit/crawler-fee-pages.test.ts`】:13 個費用頁各一條,用片段 `toEqual` 逐欄比對(例 7-11:`franchiseFee.raw` 含「30萬元」、`min` 300000;`deposit.min` 600000;`fitout.min` 1800000);洽詢的 4 個比對原文;各規則收到 404 頁回 `PARSE_FAILED`(AC-14、AC-15) — ✅ `crawler-fee-pages.test.ts` 13 個費用頁各一條加 404 頁回 PARSE_FAILED,共 26 條通過;佐證:`npm run check` 521 條全過
- [x] **UNIT-13** 費用合併和說明【自動,`tests/unit/crawler-fees.test.ts`】:① 加盟頁和費用頁都有加盟金數字 → 用加盟頁的,`source.url` 是加盟頁 ② 加盟頁只有原文「洽詢」、費用頁有數字 → 用費用頁的 ③ 都只有原文 → 用加盟頁的原文 ④ 四種狀態判斷各一條 ⑤ 沒有費用、沒有原文、沒有標記、有上次 → 上次的說明 ⑥ 都沒有 → `notMentioned` 且標待確認(AC-15、AC-16) — ✅ `crawler-fees.test.ts` 9 條通過(有數字優先、加盟頁在前、各項來源、四種說明、沿用上次、待確認);佐證:`npm run check` 521 條全過
- [x] **UNIT-14** 舊版資料換算【自動,`tests/unit/crawler-store.test.ts`】:版本 1 的檔(2 個品牌,一個有加盟金、一個沒費用)讀進來 → 版本 2;有加盟金的 `source.name` 是「官網」、`url` 是加盟頁、`fetchedAt` 是品牌的;說明分別是 `listed` 和 `notMentioned`(AC-16) — ✅ `crawler-store.test.ts` 兩條 UNIT-14 通過;實跑:正式資料檔版本 1 → 2 換算,113 個品牌都在;佐證:測試輸出、`node -e` 印 schemaVersion 2、品牌數 113
- [x] **STATE-07** 費用頁成功【自動,`tests/unit/crawler-run.test.ts`】:假抓網頁回加盟頁和費用頁 → 品牌費用來自費用頁、`source.url` 是費用頁(AC-16) — ✅ `crawler-run.test.ts` STATE-07 通過;實跑:7-11 的加盟金、保證金、裝潢來源網址是 `https://www.7-11.com.tw/fr/way.asp`;佐證:`node -e` 印出(2026-12-11)
- [x] **STATE-08** 費用頁失敗【自動】:上次有加盟金(`source.url` = 費用頁)、這次費用頁回 `HTTP_FAILED` → 加盟金沿用上次的、說明沿用上次、品牌 `done`、`feePageFailures` 有那頁(AC-16) — ✅ `crawler-run.test.ts` STATE-08 通過(費用頁 HTTP_FAILED → 費用和說明沿用上次、品牌 done、記下失敗);佐證:`npm run check` 521 條全過
- [x] **ERR-19** 費用頁失敗且上次沒資料 → 品牌照常 `done`,說明照規則算,摘要列出(AC-16) — ✅ `crawler-run.test.ts` ERR-19 通過;實跑:第四次全量時長頸鹿美語費用頁 HTTP_FAILED,品牌照常成功,摘要「費用頁失敗」列出網址和代碼,`--only giraffe` 重抓後加盟金 35 萬;佐證:實跑終端機輸出(2026-12-11)
- [x] **ERR-20** 名單上費用頁跟加盟頁不同網站 → `brandSourcesSchema` 驗證不過【自動,`tests/unit/crawler-sources.test.ts`】 — ✅ `crawler-sources.test.ts` ERR-20 通過(費用頁不同網站、http、標記值不對都擋);佐證:`npm run check` 521 條全過
- [x] **UI-02** 摘要有「費用頁失敗」「費用說明待確認」兩段【自動,`tests/unit/crawler-summary.test.ts`】 — ✅ `crawler-summary.test.ts` UI-02 通過;實跑摘要有「費用頁失敗」「費用說明待確認」兩段;佐證:實跑終端機輸出(2026-12-11)
- [x] **ACT-08** 實跑【手動】:全量跑產生版本 2 資料後,`seven-eleven`、`okmart`、`simplemartretail` 的加盟金、履約擔保、裝潢都有數字,`source.name` 是「官網」、`url` 是費用頁;佐證 `node -e` 印出(AC-14) — ✅ 第四次全量實跑後:`seven-eleven` 加盟金 30 萬、保證金 60 萬、裝潢 180 萬起;`okmart` 30 萬、60 萬、90～120 萬;`simplemartretail` 30 萬、40 萬、150～180 萬;來源都是官網費用頁;佐證:`node -e` 印出(2026-12-11)
- [x] **EXP-04** 實跑【手動】:資料檔每個品牌都有 `feeNote`;`contact` 的都有原文;摘要「費用說明待確認」是空的(AC-15) — ✅ 實跑後 113 個品牌都有費用說明:listed 36、contact 4(都附原文)、imageOnly 6、notMentioned 67(審查修改後重抓城市漢堡、天心坊);摘要「費用說明待確認」是(無);佐證:實跑終端機輸出和 `node -e` 統計(2026-12-11)
- [x] **UI-03** 詳細面板【自動,`tests/e2e`】:範例資料的有金額品牌,每個費用列有「來源:官網」連結,`target="_blank"`、`rel` 含 `noopener`、`href` 等於 `source.url`(AC-17) — ✅ `tests/e2e/fees.spec.ts` UI-03 通過(每個費用列有「來源:官網 ↗」、href 等於來源網址、target _blank、rel noopener);實機截圖 7-ELEVEN;佐證:`npm run test:e2e` 63 條全過、截圖 `4-7-ELEVEN-費用和來源.jpg`
- [x] **UI-04** 詳細面板【自動,`tests/e2e`】:範例資料四種說明的品牌各打開一次,費用區看得到對應文案(`contact` 含官網原文)和「看原頁」連結(AC-15、AC-17) — ✅ `tests/e2e/fees.spec.ts` UI-04 通過(洽詢、只在圖片、沒提三種文案和看原頁連結);實機截圖清心福全、可不可;佐證:`npm run test:e2e` 63 條全過、截圖 `5-…`、`6-…`

## 工程待問

- 第一次實跑後才知道:哪些品牌官網找不到公司名或總部地址(沒有統編的 16 個,只能靠官網上寫的)。找不到的品牌會因為缺公司名或地點進不了資料檔;實跑完把清單給使用者決定:手動在名單補 `taxId` 或 `hqOverride`(改名單內容,要使用者同意),或先不上。

## 測試結果

結果直接勾在上方測試項目。驗證版本:2026-12-11 未 commit 的工作區(擴充二審查修改後;第四次全量實跑加重抓城市漢堡、天心坊)。

## 驗收把關

驗收把關第 1 次(2026-12-11,派 `acceptance-reviewer`;理由:過程中出現過 🔴、審查之後改過 plan、實作有自己決定的事)。結論:全部達成。

| 驗收條件 | 結果 | 對應測試 | 說明 |
|---|---|---|---|
| AC-1 | ✅ 達成 | ACT-01 | 資料檔 `generatedAt` 2026-12-11、113 個品牌、沒有過時的;摘要由 `main.ts` 印出 |
| AC-1b | ✅ 達成 | ACT-02 | 自動測試比對其他品牌完全不變;實跑見測試項目 |
| AC-2 | ✅ 達成 | STATE-01、ACT-03 | |
| AC-3 | ✅ 達成 | STATE-02 | |
| AC-3b | ✅ 達成 | STATE-03 | |
| AC-4 | ✅ 達成 | ERR-03 | 別的網域沒收到請求;上次有就標過時、沒有就不放 |
| AC-5 | ✅ 達成 | ERR-05 | 欄位留空、記進被丟掉的連結、摘要列出整段都有測 |
| AC-6 | ✅ 達成 | ERR-01、ERR-02 | 超過 2 MB 兩種情況、上限值都有測 |
| AC-7 | ✅ 達成 | STATE-05 | |
| AC-8 | ✅ 達成 | ACT-06 | |
| AC-9 | ✅ 達成 | UI-01 | 自動測試逐項比對 5 段;實跑輸出節錄見備註 |
| AC-10 | ✅ 達成 | UNIT-01～10 | 179 個解析規則各有測試和片段檔 |
| AC-11 | ✅ 達成 | EXP-01 | 資料檔 113 個 |
| AC-12 | ✅ 達成 | EXP-02 | 新 8 種各 ≥ 1,最多的飲料 23 個 |
| AC-13 | ✅ 達成 | EXP-03 | 18 種產業都有職業名、圖示、顏色 |

- 多做的、寫死、影響範圍少列:大改動不在這裡查。
- 超出範圍:腳本列出 `tickets.base`、`wishes.base`、`wishes/W-001.md`～`W-006.md` 被刪,來自本機 dev 上還沒推到遠端的 commit 268a04a,不是這張單做的;用 `git diff dev` 看沒有這些檔。
- plan 要整理的地方(已改):舊數字 442、ACT-01「約 10 分鐘內」、實跑輸出沒存進備註。


驗收把關第 2 次(2026-12-11,擴充二;派 `acceptance-reviewer`,理由:擴充二審查有 🔴、審查後改過 plan 和程式)。結論:全部達成(AC-1～13 沿用第 1 次;AC-14～17 這次新查)。

| 驗收條件 | 結果 | 對應測試 | 說明 |
|---|---|---|---|
| AC-1～AC-13 | ✅ 達成 | 同第 1 次 | 腳本確認對照和勾選;資料檔 113 個品牌、`generatedAt` 2026-12-11 |
| AC-14 | ✅ 達成 | UNIT-12、ACT-08 | 7-11:30 萬、60 萬、180 萬起;OK mart:30 萬、60 萬、90～120 萬;美廉社:30 萬、40 萬、150～180 萬;來源都是官網、網址是各自的費用頁 |
| AC-15 | ✅ 達成 | UNIT-11、UNIT-12、UNIT-13、EXP-04、UI-04 | 113 個品牌都有四種之一的費用說明,要洽詢的 4 個附原文;沒金額的都有名單人工標記;上次是猜的仍列待確認 |
| AC-16 | ✅ 達成 | UNIT-13、UNIT-14、STATE-07、STATE-08、ERR-19 | 每筆費用都有來源名稱、https 原頁網址、抓取時間;費用頁失敗沿用上次(測試和長頸鹿美語實跑) |
| AC-17 | ✅ 達成 | UI-03、UI-04 | 每個費用列有「來源:{name}」連結開新分頁;沒有金額時顯示費用說明和看原頁 |

- 超出範圍:沒有(腳本結果)。多做的、寫死、影響範圍少列:大改動不在這裡查。
- 附帶(⚠️ 不影響判定):清心福全的洽詢原文開頭是「而本公司定期舉辦加盟說明會…」,面板上讀起來不太順。

## 審查結果

- plan 審查:修正後可做;🔴 7 項全部照改,🟡 全部照改,⚪ 照改 robots 群組、`// 弄壞驗證`、快取照寫;三個決定照建議。
- 改動審查:(待審)
- 完整紀錄:`plan/T-006-review.md`

## 備註

- 實跑終端機輸出節錄(2026-12-11 審查修改後第三次全量實跑,UI-01、ACT-01 的佐證;中間逐品牌的列和網址省略):

```
開始抓 179 個品牌(同一個網站間隔至少 10 秒)…
[1/179] chingshin 成功
[2/179] dayungs 成功
…
各品牌結果
  chingshin 成功
  dayungs 成功
…
過時的品牌
  canthelp GEOCODE_FAILED

有變化的品牌
  dayungs
  macc
…
新出現或改變的網址
  dayungs franchiseUrl https://www.dayungs.com/home/procedure/
  dayungs formUrl https://www.dayungs.com/home/procedure/franchisee_form/
…
被丟掉的連結
  chickilicious line://ti/p/~691210dsh
…
轉座標:查 109 筆、快取 4 筆
已寫入 data/brands.json
```

- 單上的「電話」:技術設計允許公司層級的加盟專線;這張只收市話和 0800,`09` 開頭的手機一律丟掉。
