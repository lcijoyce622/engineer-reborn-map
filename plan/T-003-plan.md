---
ticket: T-003
status: done
size: 大
mode: 放手
branch: feat/T-003-brand-data
verified: tree:fdbadae60cccda0cfb7673459aa72facf049224a
updated: 2026-12-10
---

# T-003 plan:品牌資料格式

對應的單:[T-003](../tickets/T-003.md)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-8 全部通過;`npm run check`(型別、lint、單元測試、套件漏洞)和 `npm run test:e2e` 全過;不設 `BRANDS_FILE` 的 `npm run build`(讀空清單)和設成範例檔的 `npm run build` 都成功。
- 不做(工程面):不做任何畫面(首頁只在打包時呼叫一次 `loadBrands()`,畫面不變);不動 `components/ui/`、`theme/`、`docs/design.md`、`app/layout.tsx`(T-002、T-004 範圍);不做網址 ↔ 篩選條件(`filterFromSearchParams`,T-007);不做爬蟲、單一品牌驗證流程、`stale` 超過 60 天拿掉的規則(T-006);不判斷電話是不是個人手機(格式上分不出來,由品牌名單調查人工確認);不加套件;不改 `vitest.config.mts`(測試和 `lib/` 內部用相對路徑引用)。
- 分流:大(新建共用的品牌領域和資料入口、資料結構、打包流程)。

## 上游對照

- 技術設計「工作拆分」T-003 的項目:
  - `lib/brands/`(型別與格式驗證、產業和資金門檻常數、算資金門檻、篩選、排序、顯示用金額格式)→ 作法 1～5
  - `lib/data/`(含 `BRANDS_FILE`)→ 作法 6、8
  - 範例資料檔 → 作法 7
- 要先試做:這張不負責。
- 架構:`lib/brands/` 屬品牌領域(純計算,lint 擋 `node:fs`);`lib/data/` 屬資料入口(唯一讀資料檔的地方);`data/` 放資料檔;`app/page.tsx` 屬畫面層,可以引用資料入口(只在打包時跑的頁面檔)。`lib/brands` 不引用其他層;`lib/data` 只引用 `lib/brands`。
- 畫面:不適用。

## 作法

細節(具體常數值、訊息文字、範例品牌清單)在實作清單 `.git/worktrees/t-003-brand-data-9a6784/task/T-003/brief.md`。

1. `lib/brands/constants.ts`｜常數｜`INDUSTRY_IDS`(10 個 id 照技術設計)、`INDUSTRIES`(`Record<IndustryId, { id; name; jobName; iconKey }>`)、`MONEY_TIER_IDS`、`MONEY_TIERS`(`Record<MoneyTier, { id; name; minAmount: number | null }>`,門檻 0／500000／1500000／3000000／null)、`FEE_KEYS`、`MONEY_PERIODS`、`CRAWL_ERROR_CODES`、`BRAND_SORTS`、`BRANDS_SCHEMA_VERSION = 1`、`YUAN_PER_WAN = 10000`、`BRAND_ID_PATTERN`、`TAX_ID_PATTERN`、`MONEY_TEXT`、`EMPTY_VALUE_TEXT`｜新寫,放 `lib/brands/`(名稱照技術設計「領域」「共用接口」)｜ACT-01、ACT-09
2. 【難】`lib/brands/schema.ts`｜`brandSchema`、`brandsFileSchema`、`parseBrandsFile(input: unknown): Result<BrandsFile, 'INVALID_BRANDS_FILE'>`｜zod 4 `z.strictObject`;網址欄位只收 `https:`;品牌 id 重複、`min > max` 用 `superRefine` 擋;錯誤訊息每個問題一行 `brands[<序號>](id: <id>).<欄位路徑>:<訊息>`,解析時套 zod 內建繁中語系(只套在這次解析,不改全域)｜新寫,放 `lib/brands/`;結果格式沿用 `docs/architecture.md`「共用的寫法」的錯誤格式｜ERR-01～ERR-12、STATE-01
3. `lib/brands/types.ts`｜型別｜`Brand`、`BrandsFile`、`Money`、`BrandLocation` 由 schema 用 `z.infer` 推出;再匯出 `IndustryId`、`MoneyTier`、`CrawlErrorCode`、`FeeKey`、`BrandSort`;新寫 `Result<T, C>`、`BrandFilter`;`schema.ts` 和 `types.ts` 之間只用 `import type` 互相引用型別｜新寫(照技術設計「共用接口」)｜型別檢查
4. `lib/brands/derive.ts`｜`moneyTierOf`、`matchesFilter`、`sortBrands`｜資金門檻用 `fees.totalInvestment.min`,沒有就 `secret`,門檻含下限;篩選三個條件都是「空 = 不篩」,搜尋去頭尾空白、英文轉小寫比對品牌名;排序回新陣列、不改原陣列,沒公開的排最後,同值依 `id` 由小到大｜新寫,放 `lib/brands/`｜ACT-01～ACT-06
5. `lib/brands/format.ts`｜`formatMoney(money: Money | undefined)`、`formatCount(value: number | null)`｜格式照單「規格檢查:顯示」,用 `Intl.NumberFormat('zh-TW')` 加千分位和最多一位小數｜新寫,放 `lib/brands/`｜ACT-07、ACT-08
6. 【難】`lib/data/loadBrands.ts`｜`loadBrands(): BrandsFile`｜讀 `process.env.BRANDS_FILE`(去頭尾空白後為空就用 `data/brands.json`),相對路徑以 `process.cwd()` 為準;找不到檔、不是 JSON、格式不對各丟一種錯誤訊息(含檔案路徑;格式不對時附 `parseBrandsFile` 的逐行訊息)｜新寫,放 `lib/data/`;用 `parseBrandsFile`(作法 2)｜ACT-10、ACT-11、ERR-13～ERR-15
7. `data/brands.json`、`data/fixtures/brands.sample.json`｜資料檔｜正式檔:`{ schemaVersion: 1, generatedAt: "2026-12-10T00:00:00Z", brands: [] }`;範例檔:11 個虛構品牌(清單在實作清單),網址都用 `example.com` 子網域｜新寫｜ACT-09、ACT-11、ACT-12
8. `app/page.tsx`｜`HomePage`｜函式開頭呼叫一次 `loadBrands()`(不接回傳值),加一行註解說明是為了讓資料壞掉時打包失敗;畫面文字不變｜沿用 `app/page.tsx:1-8`｜ACT-12、ERR-16、ERR-17、REG-01
9. `playwright.config.ts`｜`webServer`｜加 `env: { BRANDS_FILE: "data/fixtures/brands.sample.json" }`,e2e 打包改用範例檔｜沿用 `playwright.config.ts:15-20`｜ACT-13、REG-01
10. `tests/unit/brand-builder.ts`｜`makeBrand(overrides)`｜測試用的品牌產生器,預設值是一筆合格的 `fresh` 品牌｜新寫,放 `tests/unit/`(檔名不是 `*.test.ts`,不會被當成測試跑)｜ACT-01～ACT-06、ERR-01～ERR-12
11. `tests/unit/brands-derive.test.ts`、`brands-format.test.ts`、`brands-schema.test.ts`、`load-brands.test.ts`,`tests/fixtures/brands/not-json.json`、`invalid-url.json`｜單元測試｜照下方測試項目逐條寫｜沿用 `tests/unit/smoke.test.ts` 的寫法(`import { expect, test } from "vitest"`)｜AC-8
12. 文件｜`lib/brands/README.md`、`lib/data/README.md`、`data/README.md`(新增);`app/README.md`、`tests/README.md`(改 `page.tsx` 和測試檔的說明);`docs/tech-v1.md`「共用接口」補 `parseBrandsFile`、`formatMoney`、`formatCount` 和實際的常數名,「決策紀錄」補兩筆(空清單、金額格式)｜照 `coding-rules.md`「資料夾的 README」｜文件回讀(S6)

## 範圍對照

- 需求 1(格式與驗證)→ 作法 2、3;需求 2(常數)→ 作法 1;需求 3(規則)→ 作法 4、5;需求 4(資料入口、空清單)→ 作法 6、7、8、9;需求 5(範例檔)→ 作法 7;需求 6(只收 https)→ 作法 2。
- AC-1 → ACT-01;AC-2 → ACT-02、ACT-03;AC-3 → ACT-04;AC-4 → ACT-05、ACT-06;AC-5 → ACT-07;AC-6 → ERR-01、ERR-02;AC-7 → ACT-10、ACT-12、ERR-15、ERR-16、ERR-17;AC-8 → 全部標「自動」的項目。
- 會不會改到需求以外的行為:會改到兩處,都避不開——首頁在打包和開發模式都會讀資料檔(資料壞掉時首頁打不開,這正是需求 4);e2e 打包改用範例檔(技術設計「測試分層」本來就這樣規定)。

## 影響範圍

- 工具查到的:專案沒設 `impact.tool`,不跑 graphify。
- 人工補的:
  - `app/page.tsx` 被 `tests/e2e/smoke.spec.ts` 的 UI-01 測(標題和「轉生準備中」);畫面不變,REG-01 重跑確認。
  - `playwright.config.ts` 的打包指令被 CI(`.github/workflows/ci.yml` 的 `npm run test:e2e`)和本機 e2e 共用。
  - CI 和 Cloudflare 的 `npm run build` 不設 `BRANDS_FILE` → 讀 `data/brands.json`(空清單),REG-02 確認。
  - T-002 的主題對照表會用 `IndustryId` 的值;這張照技術設計的 10 個 id,沒有改名。
  - 專案沒有爆炸半徑表、潛規則表(`docs/` 只有產品、技術、架構、資料來源、梗文案)。

## 作法選擇

- 選了:正式資料檔先放 0 個品牌的空清單;首頁在打包時呼叫一次 `loadBrands()` 觸發驗證;金額格式「萬取一位小數、不到 1 萬顯示元、只有上限寫最高、月付加每月」;格式驗證多擋 id 重複、`min > max`、統編 8 碼、至少一個地點、不認得的欄位(使用者 2026-12-10 選定)。
- 沒選:正式打包也用範例檔(預覽站會出現虛構品牌);在 `next.config.ts` 啟動時驗證(之後頁面又會再讀一次,同一份資料讀兩次);萬一律取整數(8.5 萬會變 9 萬,跟官網原文差一截);只照單上的驗證(重複 id 會產生重複的品牌頁、沒有地點的品牌地圖上不會出現點,都要到畫面才發現)。

## 階段紀錄

- S1 開工:從 `dev`(68f0371)切 `feat/T-003-brand-data`(worktree 內,`--no-track`);檔位陪跑(大改動,上層對話指定)。
- S2 釐清:大改動;四個作法問題使用者都選建議(空清單、首頁觸發、金額格式、多加的驗證),已補進單的需求 4 和規格檢查,刪掉單上的待問。
- S3 plan:作法 12 步(【難】2 步主對話做);測試四類,單元測試全自動,打包失敗走手動。plan 審查 2 個 🔴、2 個 🟡,使用者決定全照改;使用者確認 plan。
- S4 實作:主對話寫常數、型別、格式驗證、讀資料(【難】兩步);sonnet 寫測試(先失敗:4 個檔都是模組不存在)、篩選排序、顯示格式、資料檔、首頁、e2e 設定、README;停下來問 0 次、自己決定 0 次、升級 0 次。主對話另改 `docs/tech-v1.md`。
- S5 快速檢查:`npm run check` 全過(單元測試 28 個、lint 0 錯 0 警告、漏洞 0)。
- S6 審查:三份審查沒有 🔴;🟡 測試寫法、架構文件、lint 邊界使用者決定全改。之後使用者說「放手跑」,從 S6 之後改放手。
- S5 完整驗證:測試項目全勾(單元 28 個、打包 4 次、e2e 2 次含弄壞驗證);腳本把關對得上;驗收把關 AC-1～AC-8 全部 ✅。
- S7 送出:合回前已打包並跑全套 e2e(3 passed);狀態改 shipped,等 commit 確認。
- S8 回饋:任務紀錄、三個審查各一筆、lesson 一筆(測試資料先實算);寫回潛規則表 `docs/pitfalls.md`(新建,e2e 沿用 3100 舊伺服器、打包讀哪份資料)。

## 修改檔案

正式改動:

- [新增] `lib/brands/constants.ts` — 產業、資金門檻、排序、錯誤代碼等常數
- [新增] `lib/brands/schema.ts` — zod 格式驗證、`parseBrandsFile`
- [新增] `lib/brands/types.ts` — 型別
- [新增] `lib/brands/derive.ts` — 資金門檻、篩選、排序
- [新增] `lib/brands/format.ts` — 金額、數量顯示格式
- [新增] `lib/data/loadBrands.ts` — 讀資料檔、驗證
- [新增] `data/brands.json` — 正式資料檔(空清單)
- [新增] `data/fixtures/brands.sample.json` — 範例資料
- [修改] `app/page.tsx` — 打包時呼叫 `loadBrands()`
- [修改] `playwright.config.ts` — e2e 打包用範例檔
- [修改] `eslint.config.mjs` — 擋 `lib/brands` 引用 `lib/data`(改動審查建議,使用者 2026-12-10 同意)

測試、文件、展示:

- [新增] `tests/unit/brand-builder.ts` — 測試用品牌產生器
- [新增] `tests/unit/brands-derive.test.ts`
- [新增] `tests/unit/brands-format.test.ts`
- [新增] `tests/unit/brands-schema.test.ts`
- [新增] `tests/unit/load-brands.test.ts`
- [新增] `tests/fixtures/brands/not-json.json` — 不是 JSON 的檔
- [新增] `tests/fixtures/brands/invalid-url.json` — `franchiseUrl` 是 `javascript:` 的資料檔
- [新增] `lib/brands/README.md`、`lib/data/README.md`、`data/README.md`
- [修改] `app/README.md`、`tests/README.md`
- [修改] `docs/tech-v1.md` — 共用接口、決策紀錄
- [修改] `docs/architecture.md` — 金額顯示固定字放哪、lint 邊界補一條(改動審查建議,使用者 2026-12-10 同意)
- [修改] `tickets/T-003.md`、`plan/T-003-plan.md`、[新增] `plan/T-003-review.md`

## 測試項目

單元測試都用 Vitest(`npm run test:unit`);品牌資料除了 ACT-09 用範例檔,其他都用 `makeBrand()` 造。範例品牌、預設值在實作清單「測試資料」。

### 介面(UI)

不適用(這張不做畫面;首頁沒變由 REG-01 確認)。

### 狀態(STATE)

- [x] **STATE-01** 新舊狀態只收 fresh 和 stale(規格:狀態與流程)— 自動 — ✅ fresh、stale 通過,未知狀態和少 reason 失敗(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 前置:`makeBrand()` 一筆 `freshness: { status: 'fresh' }`、一筆 `{ status: 'stale', since: '2026-11-20T02:00:00Z', reason: 'HTTP_BLOCKED' }`、一筆 `{ status: 'unknown' }`、一筆 `{ status: 'stale', since: '2026-11-20T02:00:00Z' }`(少 reason)
  - 預期:前兩筆通過;後兩筆失敗
  - 判斷:`parseBrandsFile` 回 `status` 分別是 `ok`、`ok`、`error`、`error`;失敗的訊息含 `freshness`
  - 佐證:測試輸出

### 行為(ACT)

- [x] **ACT-01** 資金門檻邊界(AC-1)— 自動 — ✅ 八筆依序回 severance、savings、savings、pension、pension、richDad、secret、secret(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/derive')
  - 資料:`fees.totalInvestment.min` 分別是 490000、500000、1499999、1500000、2999999、3000000、`null`;另一筆 `fees` 沒有 `totalInvestment`
  - 步驟:1. 每筆呼叫 `moneyTierOf`
  - 預期:`severance`、`savings`、`savings`、`pension`、`pension`、`richDad`、`secret`、`secret`
  - 判斷:`toBe` 逐筆比對字串
  - 佐證:測試輸出
- [x] **ACT-02** 職業加資金門檻篩選(AC-2)— 自動 — ✅ 只剩 a、b(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/derive')
  - 資料:A `drink` 總投資 min 300000;B `fried` 400000;C `drink` 800000;D `coffee` 300000
  - 步驟:1. `brands.filter(b => matchesFilter(b, { industries: ['drink','fried'], tiers: ['severance'], query: '' }))`
  - 預期:只剩 A、B
  - 判斷:結果的 id 陣列 `toEqual(['a','b'])`
  - 佐證:測試輸出
- [x] **ACT-03** 條件全空回全部(AC-2)— 自動 — ✅ a、b、c、d 都在(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/derive')
  - 資料:同 ACT-02
  - 步驟:1. 用 `{ industries: [], tiers: [], query: '' }` 篩
  - 預期:A、B、C、D 都在
  - 判斷:id 陣列 `toEqual(['a','b','c','d'])`
  - 佐證:測試輸出
- [x] **ACT-04** 搜尋品牌名(AC-3)— 自動 — ✅ 五種搜尋結果都符合預期(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/derive')
  - 資料:品牌名「珍奶實驗室」(id `p1`)、「TEA TIME 珍奶舖」(`p2`)、「炸雞騎士團」(`p3`)
  - 步驟:1. query `'珍奶'` 2. query `'  珍奶  '` 3. query `'tea time'` 4. query `'TeA'` 5. query `'   '`
  - 預期:1. `p1`、`p2` 2. `p1`、`p2` 3. `p2` 4. `p2` 5. 三筆都在
  - 判斷:id 陣列 `toEqual`
  - 佐證:測試輸出
- [x] **ACT-05** 四種排序,沒公開的排最後(AC-4)— 自動 — ✅ 四種排序順序符合預期,沒公開排最後(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/derive')
  - 資料:
    - 總投資:`t1` min 800000、`t2` min `null`、`t3` min 300000、`t4` 沒有 totalInvestment、`t5` min 300000
    - 加盟金:`f1` min 100000、`f2` min `null`、`f3` min 50000
    - 門市數:`s1` direct 3 franchise 10、`s2` 兩個都 `null`、`s3` direct `null` franchise 50、`s4` direct 0 franchise 0
    - 抓取時間:`d1` `2026-12-01T00:00:00Z`、`d2` `2026-12-09T00:00:00Z`、`d3` `2026-12-05T00:00:00Z`
  - 步驟:1. 各組用對應的 `BrandSort` 呼叫 `sortBrands`
  - 預期:`totalInvestmentAsc` → `t3, t5, t1, t2, t4`;`franchiseFeeAsc` → `f3, f1, f2`;`storeCountDesc` → `s3, s1, s4, s2`(門市數 = direct + franchise,`null` 當 0,兩個都 `null` 才算沒公開);`fetchedAtDesc` → `d2, d3, d1`
  - 判斷:id 陣列 `toEqual`;同值依 id 由小到大(`t3` 在 `t5` 前;`t2`、`t4` 都沒公開,`t2` 在前)
  - 佐證:測試輸出
- [x] **ACT-06** 排序不改原陣列(AC-4)— 自動 — ✅ 原陣列順序不變、回傳另一個陣列(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/derive')
  - 資料:ACT-05 總投資那組
  - 步驟:1. 記下原陣列 id 順序 2. 呼叫 `sortBrands`
  - 預期:原陣列順序不變,回傳的是另一個陣列
  - 判斷:原陣列 id `toEqual` 原順序;`result !== input`
  - 佐證:測試輸出
- [x] **ACT-07** 金額顯示格式(AC-5、規格:顯示)— 自動 — ✅ 15 組輸入的輸出完全相等(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/format')
  - 資料與預期(`period: 'once'`,raw 填任意字串):
    - `{min:800000,max:1200000}` → `80–120 萬`
    - `{min:350000,max:null}` → `35 萬起`
    - `{min:null,max:null}` → `未公開`
    - `undefined` → `未公開`
    - `{min:800000,max:800000}` → `80 萬`
    - `{min:85000,max:85000}` → `8.5 萬`
    - `{min:1234567,max:null}` → `123.5 萬起`
    - `{min:12000000,max:null}` → `1,200 萬起`
    - `{min:8000,max:null}` → `8,000 元起`
    - `{min:8000,max:12000}` → `8,000 元–1.2 萬`
    - `{min:null,max:1200000}` → `最高 120 萬`
    - `{min:0,max:0}` → `0 元`
    - `{min:3000,max:3000,period:'monthly'}` → `每月 3,000 元`
    - `{min:10000,max:20000,period:'monthly'}` → `每月 1–2 萬`
    - `{min:null,max:null,period:'monthly'}` → `未公開`
  - 步驟:1. 逐筆呼叫 `formatMoney`
  - 判斷:`toBe` 完全相等(連字號是 en dash `–`,「萬」「元」前有一個半形空白,「起」前沒有)
  - 佐證:測試輸出
- [x] **ACT-08** 門市數千分位(規格:顯示)— 自動 — ✅ 1,234／0／—(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/format')
  - 資料與預期:`1234` → `1,234`;`0` → `0`;`null` → `—`
  - 判斷:`toBe`
  - 佐證:測試輸出
- [x] **ACT-09** 範例檔合格而且涵蓋極端值(需求 5)— 自動 — ✅ 範例檔驗證通過,10 種職業、5 級門檻、五種極端值、珍奶、example.com 網域都檢查通過(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 前置:`import sample from "../../data/fixtures/brands.sample.json"`
  - 預期:1. `parseBrandsFile(sample)` 回 `ok` 2. 10 個 `IndustryId` 各至少一個品牌 3. 5 個 `MoneyTier` 各至少一個品牌(用 `moneyTierOf`) 4. 有一個品牌名 ≥ 30 字 5. 有一個品牌每個費用都是 `min`、`max` 皆 `null` 6. 有一個品牌 `totalInvestment.min` 有值、`max` 是 `null` 7. 有一個品牌 `storeCount` 兩個都 `null` 8. 有一個品牌 `freshness.status` 是 `stale` 9. 有一個品牌名含「珍奶」 10. 所有網址欄位的網域都以 `example.com` 結尾
  - 判斷:每點一個 `expect`;字數用 `[...name].length`
  - 佐證:測試輸出
- [x] **ACT-10** 讀範例檔(AC-7)— 自動 — ✅ schemaVersion 1、11 個品牌(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/data/loadBrands')
  - 前置:`vi.stubEnv('BRANDS_FILE', 'data/fixtures/brands.sample.json')`
  - 步驟:1. 呼叫 `loadBrands()`
  - 預期:回傳 `schemaVersion` 是 1、`brands.length` 是 11
  - 判斷:`toBe`
  - 佐證:測試輸出
- [x] **ACT-11** 沒設 `BRANDS_FILE` 讀正式檔(需求 4)— 自動 — ✅ 讀到 data/brands.json,0 個品牌(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/data/loadBrands')
  - 前置:`vi.stubEnv('BRANDS_FILE', '')`
  - 步驟:1. 呼叫 `loadBrands()`
  - 預期:讀到 `data/brands.json`,`brands.length` 是 0
  - 判斷:`toBe(0)`
  - 佐證:測試輸出
- [x] **ACT-12** 用範例檔打包成功(AC-7)— 手動 — ✅ 結束碼 0,`out/index.html` 存在(佐證:`BRANDS_FILE=data/fixtures/brands.sample.json npm run build` 輸出「prerendered as static content」、exit 0;來源:真打包)
  - 步驟:1. `BRANDS_FILE=data/fixtures/brands.sample.json npm run build`
  - 預期:結束碼 0,`out/index.html` 存在
  - 判斷:`echo $?` 印 0
  - 佐證:指令輸出最後幾行和結束碼
- [x] **ACT-13** e2e 真的用範例檔打包(作法 9)— 手動,弄壞驗證 — ✅ 改成 missing.json 後 e2e 打包失敗,輸出「[WebServer] Error: 找不到品牌資料檔:…/data/fixtures/missing.json」、exit 1;還原後 REG-01 3 passed(佐證:指令輸出;弄壞驗證:確認 env 有傳到打包;執行前 `lsof -i :3100` 沒輸出;來源:真打包)
  - 前置:3100 埠沒有在跑的伺服器(`lsof -i :3100` 沒輸出),否則 e2e 會沿用舊伺服器、不重新打包
  - 步驟:1. 暫時把 `playwright.config.ts` 的 `BRANDS_FILE` 改成 `data/fixtures/missing.json` 2. `npm run test:e2e` 3. 改回來
  - 預期:步驟 2 打包失敗,輸出含「找不到品牌資料檔」和 `missing.json`
  - 判斷:輸出含這兩段文字;改回後 REG-01 通過
  - 佐證:指令輸出

### 異常與邊界(ERR)

ERR-01～ERR-12 都是對 `{ schemaVersion: 1, generatedAt: '2026-12-10T00:00:00Z', brands: [<造的品牌>] }` 呼叫 `parseBrandsFile`;「失敗」= 回 `status: 'error'`、`error.code` 是 `INVALID_BRANDS_FILE`。

- [x] **ERR-01** 連結是 `javascript:`(AC-6、需求 6)— 自動 — ✅ javascript:、http:、ftp: 都失敗,訊息含品牌 id、欄位路徑、只收 https(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:id `bad-link` 的 `franchiseUrl: 'javascript:alert(1)'`;另外三筆分別是 `franchiseUrl: 'http://a.example.com'`、`contacts.formUrl: 'javascript:alert(1)'`、`source.url: 'ftp://a.example.com'`
  - 預期:四筆都失敗
  - 判斷:第一筆 `error.message` 同時含 `bad-link`、`franchiseUrl`、`只收 https`;其他三筆訊息含各自的欄位路徑(`franchiseUrl`、`contacts.formUrl`、`source.url`)
  - 佐證:測試輸出
- [x] **ERR-02** 少了必填欄位(AC-6)— 自動 — ✅ 訊息含 no-name/name、no-source/source(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:id `no-name` 的品牌拿掉 `name`;另一筆 id `no-source` 拿掉 `source`
  - 預期:失敗
  - 判斷:訊息分別含 `no-name` 和 `name`、`no-source` 和 `source`
  - 佐證:測試輸出
- [x] **ERR-03** 品牌 id 格式(規格:輸入)— 自動 — ✅ 四種不合格 id 失敗、pearl-lab-2 通過(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:id 分別是 `Pearl-Lab`、`pearl_lab`、`珍奶`、`''`;對照組 `pearl-lab-2`
  - 預期:前四筆失敗,對照組通過
  - 判斷:失敗的訊息含 `id`
  - 佐證:測試輸出
- [x] **ERR-04** 品牌 id 重複(規格:輸入)— 自動 — ✅ 訊息含 brands[1]、dup、重複(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:兩筆品牌 id 都是 `dup`
  - 預期:失敗
  - 判斷:訊息含 `brands[1]`、`dup`、`重複`
  - 佐證:測試輸出
- [x] **ERR-05** 金額最小值大於最大值(規格:輸入)— 自動 — ✅ 訊息含 fees.totalInvestment.max、areaPing.max(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:id `min-gt-max` 的 `fees.totalInvestment` 是 `{ min: 1200000, max: 800000 }`;另一筆 `areaPing: { min: 20, max: 10 }`
  - 預期:失敗
  - 判斷:第一筆訊息含 `fees.totalInvestment.max`;第二筆含 `areaPing.max`
  - 佐證:測試輸出
- [x] **ERR-06** 金額不是非負整數(規格:輸入)— 自動 — ✅ -1、1.5、'80萬'、-3 都失敗並寫出欄位(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:`fees.franchiseFee.min` 分別是 `-1`、`1.5`、`'80萬'`;`storeCount.direct` 是 `-3`
  - 預期:四筆都失敗
  - 判斷:訊息含對應的欄位路徑
  - 佐證:測試輸出
- [x] **ERR-07** 不認得的欄位(規格:輸入、安全)— 自動 — ✅ ownerName、mobile 都被擋(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:品牌多一個 `ownerName: '王小明'`;另一筆 `contacts` 多一個 `mobile: '0912345678'`
  - 預期:失敗
  - 判斷:訊息含 `ownerName`;第二筆含 `mobile`
  - 佐證:測試輸出
- [x] **ERR-08** 統一編號 8 碼數字(規格:輸入)— 自動 — ✅ 7 碼和含字母失敗,8 碼數字和 null 通過(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:`company.taxId` 分別是 `'1234567'`、`'1234567A'`;對照組 `'12345678'`、`null`
  - 預期:前兩筆失敗,對照組通過
  - 判斷:失敗的訊息含 `company.taxId`
  - 佐證:測試輸出
- [x] **ERR-09** 沒有地點(規格:輸入)— 自動 — ✅ 訊息含 locations(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:`locations: []`
  - 預期:失敗
  - 判斷:訊息含 `locations`
  - 佐證:測試輸出
- [x] **ERR-10** 日期不是 ISO(規格:輸入)— 自動 — ✅ 2026/12/09、12/20 失敗,ISO 日期和時間通過(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:`source.fetchedAt: '2026/12/09'`;`briefings: [{ date: '12/20', place: '臺北', url: null }]`;對照組 briefing `date: '2027-01-15'`、`'2027-01-15T14:00:00+08:00'`
  - 預期:前兩筆失敗,對照組通過
  - 判斷:失敗的訊息分別含 `source.fetchedAt`、`briefings[0].date`
  - 佐證:測試輸出
- [x] **ERR-11** 產業不在 10 種裡(規格:輸入)— 自動 — ✅ 訊息含 industry(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:`industry: 'bubbleTea'`
  - 預期:失敗
  - 判斷:訊息含 `industry`
  - 佐證:測試輸出
- [x] **ERR-12** 整份檔的外層格式(規格:輸入)— 自動 — ✅ schemaVersion 2、brands 不是陣列、整份 null 都失敗(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/brands/schema')
  - 資料:`schemaVersion: 2`;`brands` 不是陣列(`{}`);整份是 `null`
  - 預期:三筆都失敗
  - 判斷:前兩筆訊息分別含 `schemaVersion`、`brands`;第三筆回 `status: 'error'`
  - 佐證:測試輸出
- [x] **ERR-13** 資料檔不存在(AC-7)— 自動 — ✅ 丟錯含「找不到品牌資料檔」和 missing.json(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/data/loadBrands')
  - 前置:`vi.stubEnv('BRANDS_FILE', 'data/fixtures/missing.json')`
  - 預期:`loadBrands()` 丟錯
  - 判斷:錯誤訊息含 `找不到品牌資料檔` 和 `missing.json`
  - 佐證:測試輸出
- [x] **ERR-14** 資料檔不是 JSON(AC-7)— 自動 — ✅ 丟錯含「不是合法的 JSON」和 not-json.json(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/data/loadBrands')
  - 前置:`BRANDS_FILE` 指到 `tests/fixtures/brands/not-json.json`(內容 `{ "schemaVersion": 1,`)
  - 預期:丟錯
  - 判斷:訊息含 `不是合法的 JSON` 和 `not-json.json`
  - 佐證:測試輸出
- [x] **ERR-15** 資料檔格式不對(AC-6、AC-7)— 自動 — ✅ 丟錯含格式不對、invalid-url.json、bad-link、franchiseUrl(佐證:`npx vitest run tests/unit --reporter=verbose` 顯示 ✓;來源:假資料;先失敗:Cannot find module '../../lib/data/loadBrands')
  - 前置:`BRANDS_FILE` 指到 `tests/fixtures/brands/invalid-url.json`(一個 id `bad-link` 的品牌,`franchiseUrl` 是 `javascript:alert(1)`)
  - 預期:丟錯
  - 判斷:訊息含 `品牌資料檔格式不對`、`invalid-url.json`、`bad-link`、`franchiseUrl`
  - 佐證:測試輸出
- [x] **ERR-16** 範例檔改壞再打包會失敗(AC-7)— 手動 — ✅ 結束碼 1,輸出「品牌資料檔格式不對:…/broken.json」和「- brands[0](id: pearl-lab).franchiseUrl:只收 https 網址」(佐證:`BRANDS_FILE=<暫存檔> npm run build` 輸出和 exit 1;來源:真打包)
  - 前置:把範例檔複製到暫存資料夾,把 `pearl-lab` 的 `franchiseUrl` 改成 `javascript:alert(1)`
  - 步驟:1. `BRANDS_FILE=<暫存檔路徑> npm run build`
  - 預期:結束碼不是 0;輸出含 `品牌資料檔格式不對`、`pearl-lab`、`franchiseUrl`
  - 判斷:`echo $?` 不是 0,`grep` 得到三段文字
  - 佐證:指令輸出和結束碼
- [x] **ERR-17** 資料檔不見時打包失敗(AC-7)— 手動 — ✅ 結束碼 1,輸出「找不到品牌資料檔:…/data/fixtures/missing.json」(佐證:指令輸出和 exit 1;來源:真打包)
  - 步驟:1. `BRANDS_FILE=data/fixtures/missing.json npm run build`
  - 預期:結束碼不是 0;輸出含 `找不到品牌資料檔`
  - 判斷:同 ERR-16
  - 佐證:指令輸出和結束碼

### 迴歸(REG)

- [x] **REG-01** 首頁和試做地圖照常(影響範圍:`app/page.tsx`、`playwright.config.ts`)— 自動 — ✅ UI-01、UI-02、UI-03 共 3 passed、0 failed;執行前 `lsof -i :3100` 沒輸出(佐證:`npm run test:e2e` 輸出;來源:真打包,範例檔)
  - 前置:3100 埠沒有在跑的伺服器(`lsof -i :3100` 沒輸出)
  - 步驟:1. `npm run test:e2e`
  - 預期:既有的 UI-01、UI-02、UI-03 全過
  - 判斷:Playwright 輸出 3 passed、0 failed
  - 佐證:指令輸出
- [x] **REG-02** 不設 `BRANDS_FILE` 的正式打包(影響範圍:CI、Cloudflare)— 手動 — ✅ 結束碼 0(佐證:不設 BRANDS_FILE 的 `npm run build` 輸出「prerendered as static content」、exit 0;來源:真打包,空清單)
  - 步驟:1. `npm run build`(環境裡沒有 `BRANDS_FILE`)
  - 預期:結束碼 0
  - 判斷:`echo $?` 印 0
  - 佐證:指令輸出和結束碼
- [x] **REG-03** 檢查全過,規則都有單元測試(AC-8:ACT-01～ACT-11、STATE-01、ERR-01～ERR-15 都是自動測試)— 自動 — ✅ 型別、lint、28 個單元測試、套件漏洞 0 全過,exit 0(佐證:`npm run check` 輸出;來源:指令)
  - 步驟:1. `npm run check`
  - 預期:型別、lint、單元測試、套件漏洞都過
  - 判斷:結束碼 0
  - 佐證:指令輸出

### 防呆對照

- 輸入:品牌 id 格式 → ERR-03;id 重複 → ERR-04;金額非負整數 → ERR-06;最小值不大於最大值 → ERR-05;統編 → ERR-08;至少一個地點 → ERR-09;ISO 日期 → ERR-10;不認得的欄位 → ERR-07;產業 → ERR-11
- 資料量(200 個品牌以內):篩選和排序是純陣列運算,不另外測;不做
- 狀態與流程(fresh、stale)→ STATE-01
- 錯誤 → ERR-01、ERR-02、ERR-13～ERR-17
- 顯示 → ACT-07、ACT-08
- 安全:網址只收 https → ERR-01;不收負責人姓名、個人手機 → ERR-07(沒有這種欄位,多出來就擋)

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:fdbadae60cccda0cfb7673459aa72facf049224a。

## 驗收把關

`/task` 驗證完派 `acceptance-reviewer` 產出,原樣貼在這裡。派的依據:審查之後改過 plan(加修改檔案、改檔位)。把關版本:tree:fdbadae60cccda0cfb7673459aa72facf049224a;第 1 次把關。

結論:八條驗收條件全部達成。超出範圍的改動沒有。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 | 不適用 | ✅ 達成 | ACT-01 | `lib/brands/derive.ts`(`moneyTierOf`)、`lib/brands/constants.ts:52-56` | 測試用 49 萬、50 萬、149.9999 萬、150 萬、299.9999 萬、300 萬、沒有值、沒有總投資這幾種情況,逐一比對算出的門檻;門檻值和名稱跟單上一致,下限也算在內 |
| AC-2 | 不適用 | ✅ 達成 | ACT-02、ACT-03 | `lib/brands/derive.ts`(`matchesFilter`) | 「飲料、炸物」加「遣散費就夠」只剩 a、b;條件全空時四筆都在 |
| AC-3 | 不適用 | ✅ 達成 | ACT-04 | `lib/brands/derive.ts`(`matchesFilter`) | 「珍奶」和前後有空白的結果一樣;`tea time`、`TeA` 都找得到;只打空白時回全部 |
| AC-4 | 不適用 | ✅ 達成 | ACT-05、ACT-06 | `lib/brands/derive.ts`(`sortBrands`) | 四種排序順序都比對過;沒公開的排最後;不改原本的清單 |
| AC-5 | 不適用 | ✅ 達成 | ACT-07 | `lib/brands/format.ts`(`formatMoney`) | 「80–120 萬」「35 萬起」「未公開」完全相等;也涵蓋規格的顯示規則 |
| AC-6 | 不適用 | ✅ 達成 | ERR-01、ERR-02、ERR-15 | `lib/brands/schema.ts:14`、`lib/brands/schema.ts:135` | `javascript:` 時訊息寫出 `bad-link`、`franchiseUrl`、「只收 https」;少 `name`、`source` 時也寫出品牌 id 和欄位 |
| AC-7 | 不適用 | ✅ 達成 | ACT-10、ACT-12、ERR-13～ERR-17 | `lib/data/loadBrands.ts`、`app/page.tsx:1-5` | 單元測試證明三種錯誤會報錯;實際打包範例檔 exit 0,改壞後 exit 1 並寫出 `brands[0](id: pearl-lab).franchiseUrl`;打包沒重跑 |
| AC-8 | 不適用 | ✅ 達成 | REG-03 | `tests/unit/` 四個測試檔 | 規則都有自動單元測試,重跑全過 |

- 多做的:不在這裡查(大改動)
- 超出範圍:沒有(腳本以 origin/dev 為起點比對)
- 影響範圍少列:大改動不在這裡查
- 沒重跑的:`npm run build`、`npm run test:e2e`、套件漏洞檢查,採用 plan 的佐證;驗證版本沒核對(會寫入 git)

## 審查結果

- plan 審查:修正後可做;🔴 超長名稱字數不夠、月付未公開沒定 → 都照改;🟡 兩項也照改
- 改動審查:沒有 🔴;需求盲審無發現;慣例審 🟡 測試 `as` 硬轉和寫法不一致、架構文件對不上;架構審 🟡 架構文件、建議 lint 擋 `lib/brands` 引用 `lib/data`;全部照改
- 完整紀錄:plan/T-003-review.md

## 備註

- 單元測試和 `lib/` 內部用相對路徑引用(`vitest.config.mts` 沒設 `@/` 別名);`app/` 照 Next 慣例用 `@/lib/...`。
- `loadBrands()` 每次呼叫都重讀檔案,不做快取:200 個品牌以內、只在打包時跑。
