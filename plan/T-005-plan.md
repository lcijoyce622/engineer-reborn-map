---
ticket: T-005
status: shipped
size: 大
mode: 陪跑
branch: feat/T-005-brand-survey
verified: tree:47c2c0bba631675a9b5160c3299fc4d351f2e7e8
updated: 2026-12-10
---

# T-005 plan:品牌名單調查

對應的單:[T-005](../tickets/T-005.md)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-5 全部通過;`npm run check`(型別、lint、單元測試、套件漏洞)全過;技術設計、架構文件、T-006 的單改成「爬蟲本機手動跑」,不再有排程的規則。
- 不做(工程面):不寫解析規則、不裝 cheerio(T-006);不做爬蟲本體、`crawler/config.ts`、排程 workflow(T-006);`BrandSource` 不放 `adapter` 欄位(T-006 加);不動 `app/`、`components/`、`theme/`(T-004 範圍);不加套件;不收負責人姓名、個人手機;不呼叫 Nominatim、不填 `hqOverride` 座標(T-006 試做)。
- 分流:大(新增爬蟲層 `crawler/` 和品牌名單接口 `BrandSource`、改技術設計的爬蟲執行方式)。

## 上游對照

- 技術設計「工作拆分」T-005 的項目:
  - 40 個候選品牌的可行性 → 作法 1～6
  - 本機試抓(原「從排程主機試抓」,使用者 2026-12-10 改成本機手動跑)→ 作法 4
  - 人工打開官網確認 → 作法 3
  - 定 30 個寫進 `crawler/sources.ts` → 作法 7～9
- 要先試做(這張負責第二列「30 個品牌夠多官網允許爬、費用寫得夠清楚、從本機抓得到」):試抓結果回寫 `docs/tech-v1.md`「要先試做」那列的「結果」欄 → 作法 11。
- 偏離技術設計:`BrandSource` 這張先不含 `adapter`(使用者 2026-12-10 同意),回寫 `docs/tech-v1.md`「共用接口」和決策紀錄 → 作法 11。爬蟲改成本機手動跑、拿掉排程(使用者 2026-12-10 決定,這張一起改技術設計、架構文件、T-006 的單)→ 作法 13。
- 架構:`crawler/` 屬爬蟲層,只引用品牌領域 `lib/brands/`(`docs/architecture.md`「分層」);新品牌放 `crawler/sources.ts`(「新東西放哪」)。

## 工程待問

- 已答(2026-12-10):單上需求 3 改成「每個候選用瀏覽器核對;入選的由人看過」;水果類找不到品牌,單上需求 4、AC-3、不做改成這版先空著。

## 作法

細節(候選清單、腳本規格、表格欄位、測試資料)在實作清單 `.git/worktrees/t-005-brand-survey-613a65/task/T-005/brief.md`。調查類步驟(1～6)要逐站判斷,全部由主對話做。

1. 【難】(暫存,不進 repo)｜候選清單｜10 類各 4 個、共 40 個有官網加盟專區的品牌;用網路搜尋 + 品牌官網找加盟頁網址｜發現來源照 `docs/data-sources.md`「來源」(入口網站只用來發現)｜AC-1
2. 【難】(暫存腳本 `trial-fetch.mjs`,放 scratchpad,不進 repo)｜試抓程式｜照實作清單第 2 節:每個候選讀 robots.txt,允許才抓加盟頁一次;記狀態碼、最後網域、大小、花多久;從頁面文字找欄位、統一編號、公司名;有同網域的使用條款頁就抓來找禁止爬取的字;沒寫統編用公司名查經濟部公司登記資料。每次請求間隔 10 秒、逾時 30 秒、單頁上限 2 MB、User-Agent `engineer-reborn-map-survey (+https://github.com/lcijoyce622/engineer-reborn-map)`｜數值沿用 `docs/tech-v1.md`「常數與設定」｜ACT-03
3. 【難】(瀏覽器 + 使用者)｜確認官網｜找候選時已用瀏覽器打開 40 個官網核對網域;入選的 30 個整理成可點的清單給使用者自己打開確認(使用者 2026-12-10 決定),回覆後才填「已看」｜—｜ACT-04
4. 本機跑試抓程式｜—｜結果填調查表的 robots.txt、使用條款、本機、欄位、統一編號欄｜作法 2 的程式｜ACT-03
5. (取消)GitHub 排程主機試抓:爬蟲改成本機手動跑,不做(使用者 2026-12-10 決定)
6. 統一編號｜—｜作法 2 的程式:官網頁面有就用;沒有用公司名查經濟部公司登記(`docs/data-sources.md` 列的政府開放資料),查到 1 筆名稱完全相符才填,查不到寫「查無」｜—｜ACT-03
7. 【難】`docs/brand-survey.md`｜調查結論表｜一個候選一列,欄:產業、品牌、加盟頁網址、robots.txt、使用條款、本機、欄位、統一編號、人工確認、結果(入選／不收:原因);表上方一段寫入選數、每類入選數、調查日期、水果類為什麼沒有品牌;不寫過程｜欄位名稱對照 `docs/data-sources.md`「欄位」｜ACT-03、ACT-04、ACT-05、ACT-06
8. `crawler/sourceSchema.ts`｜`brandSourceSchema`、`brandSourcesSchema`、型別 `BrandSource`｜`z.strictObject({ id, name, industry, franchiseUrl, taxId, hqOverride })`:`id`、`name`、`industry`、`franchiseUrl` 取 `brandSchema.shape` 的同名欄位;`taxId` 取 `brandSchema.shape.company.shape.taxId`;`hqOverride` 用 `brandLocationSchema.pick({ address, lat, lng }).nullable()`;`brandSourcesSchema` = 陣列 + `superRefine` 擋 id 重複和加盟頁網址重複｜沿用 `lib/brands/schema.ts:38-58`(地點、品牌欄位)、`lib/brands/schema.ts:96-108`(id 重複的寫法)｜ACT-01、ERR-01～ERR-05
9. `crawler/sources.ts`｜`BRAND_SOURCES: BrandSource[]`｜照實作清單「1b 入選規則」挑(每類保底 1 個、每類最多 4 個、依排序鍵補到 30);入選品牌一個一筆,照產業順序(`INDUSTRY_IDS`)排;`hqOverride: null`｜型別用作法 8｜ACT-01、ACT-02
10. `tests/unit/crawler-sources.test.ts`｜單元測試｜ACT-01、ACT-02、ERR-01～ERR-05;檔名照 `tests/README.md` 慣例｜沿用 `tests/unit/brands-schema.test.ts` 的寫法｜ACT-01、ACT-02、ERR-01～ERR-05
11. `docs/tech-v1.md`｜「共用接口」的 `BrandSource`、「要先試做」第二列「結果」、決策紀錄｜`BrandSource` 保留 `adapter: BrandAdapter` 那一行,後面註明「T-006 加;T-005 的 `crawler/sourceSchema.ts` 還沒有」,其餘欄位改成跟實作一致;試做結果寫入選數、本機抓不到幾個;決策紀錄加一行｜—｜(文件)
13. 【難】`docs/tech-v1.md`、`docs/architecture.md`、`tickets/T-006.md`｜爬蟲執行方式｜把每週排程、自動開 PR、自動合併、`stale` 60 天拿掉、從排程主機試抓的規則改成本機手動跑、`--only <id>` 只抓指定品牌;決策紀錄加一行、舊的兩條標註被取代;T-006 的單照使用者 2026-12-10 同意的內容改｜—｜(文件)
12. `crawler/README.md`、`tests/README.md`｜資料夾說明｜新建 `crawler/README.md`(層、每個檔一句、對外接口、改的時候注意);`tests/README.md` 檔案清單加一行｜照 `~/code/ai-config/skills/task/references/coding-rules.md:66`「資料夾的 README」、`lib/brands/README.md` 的段落｜(文件)

## 範圍對照

- AC-1(40 個候選、欄位齊)← 作法 1～7
- AC-2(名單每個都允許、沒禁止、本機抓得到、看過)← 作法 3、4、7、9
- AC-3(10 類各至少 1 個)← 作法 9
- AC-4(不收的寫原因)← 作法 7
- AC-5(用 T-003 格式驗證)← 作法 8、10
- 會不會改到需求以外的行為:程式不會(`crawler/` 是新資料夾,沒有人引用;不動 `lib/brands/`)。文件會:技術設計和 T-006 的單改成爬蟲本機手動跑,這是使用者 2026-12-10 決定的設計變更。

## 影響範圍

- 工具查到的:專案沒設 `impact.tool`,不跑 graphify。新檔只引用 `lib/brands/schema.ts` 的 `brandSchema`、`brandLocationSchema` 和 `lib/brands/constants.ts`(唯讀引用,不改它們)。
- 人工補的:`docs/tech-v1.md` 的 `BrandSource` 和爬蟲執行方式是 T-006 要照著做的,改了同步改 T-006 的單;T-004(版面外框)頂欄有「資料更新日期」,資料改成手動更新後日期不會每週變,畫面不用改。

## 作法選擇

- 選了:名單先只放基本欄位(id、名稱、產業、加盟頁網址、統編、手動總部),驗證拿品牌資料格式同名欄位的規則;試抓用本機程式跑,不用 AI 一頁一頁看。
- 沒選:現在就放解析規則欄位並填空規則(跑爬蟲時每個品牌都會失敗);從 GitHub 排程主機試抓(爬蟲改成本機手動跑後用不到);用瀏覽器逐頁讀欄位(很耗資源,使用者 2026-12-10 指出)。

## 階段紀錄

- S1 開工:從 `dev`(76bcbbb)切 `feat/T-005-brand-survey`;檔位陪跑(交辦時指定)。
- S2 釐清:大小判大(新增爬蟲層、接口、workflow);待問兩題已答(芭樂 = 水果切盤／水果攤;品牌由調查挑),另定名單格式和試抓方式。
- S5 驗收把關:全部 ✅;打包和 e2e 21 條全過(合回前全套)。
- S6 審查:需求盲審 🔴 1(每類上限沒寫進單)→ 補單需求 4、6;洗思特換加盟頁、萊爾富不收 → 26 個;product.md 加進範圍。S5 完整驗證全勾。
- S4 修試抓程式(robots.txt 照 RFC 9309 判斷)重跑 6 個,全家改成抓得到;照入選規則選出 27 個(每類最多 4 個,湊不滿 30)。
- S4 本機試抓 40 個跑完(結果存在共用筆記資料夾 T-005-local-probe.json);7 個 robots 讀不到被誤標,待修程式重跑。用量上限中斷,交接見共用筆記 T-005-交接.md。
- S4 調查中:使用者指出用瀏覽器逐頁讀很耗資源、爬蟲不需要每週跑 → 改用本機試抓程式;爬蟲改本機手動跑,單改需求 2、AC-2、AC-4、不做,技術設計、架構文件、T-006 的單一起改(使用者 2026-12-10 同意)。試抓分支 `trial/T-005-fetch` 沒推過,使用者 2026-12-10 在終端機刪掉本機工作區和分支。
- S4 調查中:水果類找不到品牌、單改 4 處(需求 3、需求 4、AC-3、不做),使用者 2026-12-10 同意。
- S3 plan:調查 6 步 + 名單與驗證 3 步 + 文件 2 步;測試分行為、異常兩類。plan 審查修正後可做(4 必修、3 建議全部照改,使用者 2026-12-10 決定);名額每類保底 1、最多 4;入選的由使用者自己看官網。

## 修改檔案

正式改動:

- [新增] `crawler/sourceSchema.ts` — 品牌名單的格式驗證和 `BrandSource` 型別
- [新增] `crawler/sources.ts` — 入選品牌名單
- [新增] `crawler/README.md` — 爬蟲資料夾說明
- [新增] `docs/brand-survey.md` — 40 個候選的調查結論表
- [修改] `docs/tech-v1.md` — `BrandSource` 接口、要先試做結果、爬蟲改本機手動跑、決策紀錄
- [修改] `docs/architecture.md` — 爬蟲層改成只在本機手動跑
- [修改] `tickets/T-006.md` — 爬蟲改本機手動跑、`--only` 只抓指定品牌、拿掉排程;備註補 lint 邊界
- [修改] `docs/product.md` — 功能表「爬蟲:30 個品牌定時更新」改成本機手動跑(使用者 2026-12-10 同意加進範圍)

測試、文件、展示:

- [新增] `tests/unit/crawler-sources.test.ts` — 名單格式和產業涵蓋
- [修改] `tests/README.md` — 檔案清單加一行
- [修改] `tickets/T-005.md`、[新增] `plan/T-005-plan.md`、`plan/T-005-review.md` — 單、plan、審查紀錄

## 測試項目

### 行為(ACT)

- [x] **ACT-01** 名單通過品牌名單格式驗證(AC-5)— 自動 — ✅ 佐證:`npx vitest run tests/unit/crawler-sources.test.ts` 6 passed;名單 26 筆(來源:vitest 輸出)。先失敗:Cannot find module '../../crawler/sourceSchema'
  - 前置:`crawler/sources.ts` 的 `BRAND_SOURCES`
  - 步驟:1. `brandSourcesSchema.safeParse(BRAND_SOURCES)`
  - 預期:`success === true`;筆數 `>= 1` 且 `<= 30`
  - 判斷:`expect(result.success).toBe(true)`,失敗時印出每個 issue 的路徑和訊息;`BRAND_SOURCES.length` 介於 1～30
  - 佐證:`npx vitest run tests/unit/crawler-sources.test.ts` 輸出
- [x] **ACT-02** 名單水果以外 9 類各至少 1 個(AC-3)— 自動 — ✅ 佐證:同上 vitest 通過;9 類各 ≥1(飲料 4、炸物 4、速食 1、超商 3、雞蛋糕 1、東山鴨頭 2、早餐 4、咖啡 3、自助洗衣 4)。先失敗:同 ACT-01
  - 前置:同 ACT-01
  - 步驟:1. 對 `INDUSTRY_IDS` 裡 `fruit` 以外的每個 id 數 `BRAND_SOURCES` 裡 `industry` 相同的筆數
  - 預期:9 個 id 每個都 `>= 1`;水果類沒有品牌的原因寫在 `docs/brand-survey.md` 摘要(ACT-06 一起看)
  - 判斷:逐一 `expect(count).toBeGreaterThanOrEqual(1)`,訊息帶產業 id
  - 佐證:同上
- [x] **ACT-03** 調查表 40 列、每列每欄都有結果(AC-1)— 手動 — ✅ 佐證:檢查程式輸出 `ACT-03 rows=40 empty=0`
  - 前置:`docs/brand-survey.md`
  - 步驟:1. 跑實作清單「7b 檢查腳本」:數資料列、檢查每列 10 欄都不是空字串、也不是「?」「待查」
  - 預期:資料列 = 40;空欄 = 0
  - 判斷:腳本印出 `rows=40 empty=0`
  - 佐證:腳本輸出
- [x] **ACT-04** 入選品牌在調查表上四項都通過(AC-2)— 手動 — ✅ 佐證:檢查程式輸出 `ACT-04 listed=26 matched=26 failed=0 surveySelected=26`;人工確認由使用者 2026-12-10 打開 27 個官網回覆「都沒問題」(萊爾富後來改不收)
  - 前置:`crawler/sources.ts`、`docs/brand-survey.md`
  - 步驟:1. 檢查腳本把名單每個 `franchiseUrl` 對到調查表同網址那列 2. 看那列的 robots.txt、使用條款、本機、人工確認四欄
  - 預期:名單每筆都對得到一列;robots.txt 欄「允許」、使用條款欄「未禁止」開頭、本機欄「200」、人工確認欄「已看」開頭;該列結果是「入選」;調查表「入選」的列數 = 名單筆數
  - 判斷:腳本印出 `listed=<N> matched=<N> failed=0 surveySelected=<N>`
  - 佐證:腳本輸出
- [x] **ACT-05** 不收的品牌都寫了原因(AC-4)— 手動 — ✅ 佐證:檢查程式輸出 `ACT-05 rejected=14 noReason=0 selected+rejected=40`
  - 前置:`docs/brand-survey.md`
  - 步驟:1. 檢查腳本取結果欄不是「入選」的列
  - 預期:每列結果欄是「不收:<原因>」,原因只能是:擋程式、沒寫費用、禁止爬取、需登入或驗證碼、同類已滿、轉到別網域、網站憑證錯誤、網站設定錯誤、網址是個人手機號碼、沒有加盟頁
  - 判斷:腳本印出 `rejected=<M> noReason=0`;入選 + 不收 = 40
  - 佐證:腳本輸出
- [x] **ACT-06** 入選不滿 30 個時有記原因(需求 4)— 手動 — ✅ 佐證:調查表摘要原文:「入選不到 30 個:每類最多收 4 個(使用者 2026-12-10 決定)……合計只能收 26 個」;「芭樂(水果切盤／水果攤)沒有品牌:找不到有官網加盟頁的……」
  - 前置:`docs/brand-survey.md` 表上方摘要
  - 預期:入選 = 30;或入選 < 30 且摘要有一句原因;摘要有一句水果類為什麼沒有品牌(AC-3)
  - 判斷:人工讀摘要
  - 佐證:摘要原文

### 異常與邊界(ERR)

- [x] **ERR-01** 加盟頁網址不是 https 會被擋(規格:安全)— 自動 — ✅ 佐證:vitest 通過(http、javascript: 都失敗且路徑含 franchiseUrl)。先失敗:同 ACT-01
  - 資料:一筆合格名單項,`franchiseUrl` 改成 `http://example.com/franchise`;另一筆改成 `javascript:alert(1)`
  - 預期:兩筆都 `success === false`,issue 路徑含 `franchiseUrl`
  - 判斷:`expect(result.success).toBe(false)` 且 `issues.some(i => i.path.includes("franchiseUrl"))`
  - 佐證:vitest 輸出
- [x] **ERR-02** 統一編號格式錯會被擋(規格:資料)— 自動 — ✅ 佐證:vitest 通過(7 碼、含字母失敗;null、8 碼通過)。先失敗:同 ACT-01
  - 資料:`taxId` 分別為 `"1234567"`(7 碼)、`"1234567a"`;對照組 `null` 和 `"12345678"` 要通過
  - 預期:前兩筆失敗、路徑含 `taxId`;後兩筆通過
  - 判斷:同 ERR-01 寫法
  - 佐證:vitest 輸出
- [x] **ERR-03**(取消)試抓 workflow:爬蟲改本機手動跑,不做 GitHub 試抓;沒有新增任何 workflow 檔 — 手動 — ✅ 佐證:`git diff --name-only dev -- .github` 沒有輸出
  - 步驟:1. `git diff --name-only dev -- .github`
  - 預期:沒有輸出
  - 判斷:輸出為空
  - 佐證:指令輸出
- [x] **ERR-04** 品牌 id 重複、加盟頁網址重複會被擋(規格:資料)— 自動 — ✅ 佐證:vitest 通過(id 重複、網址重複都失敗且訊息含「重複」)。先失敗:同 ACT-01
  - 資料:兩筆相同 `id`;另一組兩筆不同 `id`、相同 `franchiseUrl`
  - 預期:都失敗,訊息含「重複」
  - 判斷:`success === false` 且某個 issue message 含「重複」
  - 佐證:vitest 輸出
- [x] **ERR-05** 不認得的欄位和不認得的產業會被擋(規格:資料)— 自動 — ✅ 佐證:vitest 通過(多 adapter 欄位、industry pizza 都失敗)。先失敗:同 ACT-01
  - 資料:多一個欄位 `adapter: "x"`;`industry: "pizza"`
  - 預期:都失敗
  - 判斷:`success === false`
  - 佐證:vitest 輸出
- [x] **ERR-06** 調查表和名單沒有個人姓名、手機(規格:安全)— 手動 — ✅ 佐證:手機號碼 grep 對 docs/brand-survey.md、crawler/sources.ts 沒有輸出;調查表沒有人名欄;個人手機網域那列網址寫「不記」
  - 步驟:1. `grep -nE '09[0-9]{2}[- ]?[0-9]{3}[- ]?[0-9]{3}' docs/brand-survey.md crawler/sources.ts` 2. 人工讀調查表,確認沒有人名欄或人名
  - 預期:grep 沒有輸出;表上沒有人名
  - 判斷:輸出為空
  - 佐證:指令輸出
- [x] **ERR-07** 迴歸:`npm run check` 全過、沒動到 `app/` `components/` `theme/` `lib/`— 手動 — ✅ 佐證:`npm run check` 結束碼 0(全部單元測試 36 passed、audit 0 vulnerabilities);`git diff --name-only dev -- app components theme lib` 沒有輸出
  - 步驟:1. `npm run check` 2. `git diff --name-only dev -- app components theme lib`
  - 預期:check 結束碼 0;第 2 步沒有輸出
  - 判斷:結束碼、輸出為空
  - 佐證:指令輸出

### 防呆對照

- 安全(不記負責人姓名、個人手機)→ 調查表只有公司層級欄位 → ERR-06
- 安全(要登入、驗證碼、403 不抓不繞過)→ 試抓程式遇到就停、記原因;人工確認時不登入 → ACT-05
- 資料量(40 候選、30 入選)→ ACT-03、ACT-01、ACT-06

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:47c2c0bba631675a9b5160c3299fc4d351f2e7e8。

## 驗收把關

派 `acceptance-reviewer`(大改動,過程中出現過 🔴、審查後改過單)。把關版本:tree:47c2c0bba631675a9b5160c3299fc4d351f2e7e8;第 1 次把關。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 | 不適用 | ✅ 達成 | ACT-03 | `docs/brand-survey.md` 調查表 | 我自己重算:40 列、每列 10 欄、空格 0。沒抓到的格子寫「未抓(robots 讀不到)」,找不到統編的寫「查無」,咻等一ㄟ的網址寫「不記(網域是個人手機號碼)」,每格都有寫結果 |
| AC-2 | 不適用 | ✅ 達成 | ACT-04 | `crawler/sources.ts`、`docs/brand-survey.md` | 名單 26 筆逐一對到調查表:robots.txt 都是允許,條款都是未禁止,本機都是 200,人工確認都是「已看」,結果都是入選。調查表的入選也剛好 26 列,一個不差。「有人看過」的依據是 plan 寫使用者回覆「都沒問題」,這點我沒辦法自己再查一次 |
| AC-3 | 不適用 | ✅ 達成 | ACT-02、ACT-06 | `tests/unit/crawler-sources.test.ts:30-35`、`docs/brand-survey.md` 結論段 | 重跑測試通過。水果以外 9 類都至少 1 個(速食和雞蛋糕剛好 1 個)。水果類沒有品牌的原因寫在調查表的結論段 |
| AC-4 | 不適用 | ✅ 達成 | ACT-05 | `docs/brand-survey.md` 調查表的結果欄 | 不收的 14 列都寫了「不收:原因」。實際用到的原因有:同類已滿、網站憑證錯誤、網站設定錯誤、擋程式、沒有加盟頁、網址是個人手機號碼 |
| AC-5 | 不適用 | ✅ 達成 | ACT-01 | `crawler/sourceSchema.ts:5-29`、`tests/unit/crawler-sources.test.ts:22-28` | 名單的欄位規則直接沿用 T-003 品牌格式的同名欄位。重跑 vitest:6 個測試全過 |

- 多做的:大改動不重做需求盲審,這項不查。
- 超出範圍:沒有(腳本跟 origin/dev 比對)。
- 影響範圍少列:大改動不在這裡查。
- 單寫得不清楚:AC-4 括號把「沒寫費用」列為不收理由,但入選 26 個裡有 16 個沒寫加盟金也沒寫總投資,沒有品牌因沒寫費用被拿掉;要確認使用者是否接受「沒寫費用也照收」。

## 審查結果

- plan 審查:修正後可做;4 個必修(入選規則、檢查腳本、沒抓的格子填法、檔案路徑)和 3 個建議全部照改。
- 改動審查:三份都派(架構審因新增程式檔要派);🔴 1 項(名單 27 個不符需求 4)使用者決定補單;處理見審查紀錄。
- 完整紀錄:plan/T-005-review.md
