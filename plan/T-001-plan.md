---
ticket: T-001
status: done
size: 大
mode: 陪跑
branch: feat/T-001-skeleton
verified: tree:defcf08ff63aec9894ef64fd593b161c6ce16021
updated: 2026-12-10
---

# T-001 plan:建骨架

對應的單:[T-001](../tickets/T-001.md)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-7 全部通過;型別檢查、lint、單元測試、e2e、打包都過;GitHub 上的檢查流程綠燈;`*.pages.dev` 打得開
- 不做(工程面):不裝樣式框架(Tailwind 這類,T-002 定);不建 `lib/brands`、`lib/data`、`theme/`(T-003、T-002);不做任何正式頁面;不設主分支保護規則(爬蟲要能直接推,見技術設計)
- 分流:大(新專案骨架、套件、CI、部署,全部是共用層)

## 上游對照

- 技術設計「工作拆分」T-001 的項目:
  - Next 靜態輸出、`images.unoptimized` → 作法 1、2
  - TypeScript → 作法 1、3
  - ESLint(含引用邊界)→ 作法 6
  - Vitest、Playwright → 作法 7、8、9
  - CI(`npm ci`、外掛鎖雜湊值)→ 作法 10
  - Dependabot → 作法 11
  - Cloudflare Pages 部署、公開 GitHub repo → 作法 13、14
  - 試做地圖 → 作法 5
- 要先試做:Leaflet 和點合併在 Next 靜態輸出能正常打包、只在瀏覽器載入(作法 5;結果寫回 `docs/tech-v1.md`「要先試做」和決策紀錄,作法 15)
- 架構:照 `docs/architecture.md`;這張只建 `app/`、設定檔、`scripts/`、`tests/`、`.github/`,不建 `lib/`、`theme/`、`crawler/`、`components/`(lint 邊界先寫好,資料夾由之後的單建)
- 畫面:不適用(只有暫時的首頁文字和試做地圖頁,T-002 之後才有設計規範)

## 作法

1. `package.json`、`.nvmrc`｜套件和指令｜Node 22(`.nvmrc` 寫 `22`);dependencies:`next@16.5.1`、`react@19.3.1`、`react-dom@19.3.1`、`leaflet@1.9.4`、`react-leaflet@5.0.0`、`react-leaflet-cluster@4.1.3`、`zod@4.6.7`(cheerio 延到 T-006,見單的「不做」);devDependencies:`typescript@5.9.3`、`@types/node@22.20.7`、`@types/react@19.3.3`、`@types/react-dom@19.3.0`、`@types/leaflet@1.9.23`、`eslint@10.16.0`、`eslint-config-next@16.5.1`、`vitest@5.1.2`、`@playwright/test@1.65.2`;scripts:`dev`、`build`、`typecheck`、`lint`、`test:unit`、`test:e2e`、`audit`(`npm audit --audit-level=moderate`)、`check`(typecheck+lint+test:unit+audit)｜指令名稱新定(task-board 只有 dev、build、lint、test)｜UI-01、ACT-01
2. `next.config.ts`｜Next 設定｜`output: "export"`、`images: { unoptimized: true }`、`trailingSlash: true`、`reactStrictMode: true`｜新寫｜ACT-02
3. `tsconfig.json`｜型別設定｜`strict: true`、路徑別名 `@/*` 指到專案根目錄｜沿用 `~/code/task-board/tsconfig.json`｜ACT-01
4. `app/layout.tsx`、`app/page.tsx`｜根版面、暫時首頁｜`<html lang="zh-Hant">`;標題「軟體工程師失業轉生地圖」;首頁只顯示網站名稱和一行「轉生準備中」｜新寫,放畫面層｜UI-01
5. 【難】`app/spike-map/page.tsx`、`app/spike-map/_components/SpikeMap.tsx`、`app/spike-map/_components/SpikeMapClient.tsx`｜試做地圖頁｜page 用 `next/dynamic` 載入 `SpikeMapClient`(`ssr: false`);`SpikeMapClient` 用 react-leaflet 畫全台視野、3 個點(兩個在台北相距 200 公尺、一個在台南),點用 `L.divIcon`(不用 Leaflet 預設圖檔),外面包 `react-leaflet-cluster`;右下角 OpenStreetMap 來源標示;只有這頁引入 `leaflet/dist/leaflet.css`、`react-leaflet-cluster/dist/assets/MarkerCluster.css`、`react-leaflet-cluster/dist/assets/MarkerCluster.Default.css`(套件不會自動帶樣式)｜新寫,放畫面層(試做,T-008 取代)｜UI-02、UI-03、ERR-01
6. `eslint.config.mjs`｜lint 設定與引用邊界｜`eslint-config-next` 的 core-web-vitals 和 typescript 規則;`docs/architecture.md`「寫成 lint 的邊界」五條寫成 `no-restricted-imports` 六組(A～F,見實作清單第 6 步;F 組套到其他所有檔,放行 `scripts/`),每個檔只落在一組(同一個檔符合多組時只有最後一組生效)｜沿用 `~/code/task-board/eslint.config.mjs` 的 `boundary()` 寫法|ACT-03
7. `vitest.config.mts`、`tests/unit/smoke.test.ts`｜單元測試｜只跑 `**/*.test.ts`,排除 `tests/e2e/`;smoke 測一個斷言:`1 + 1 === 2`,確認測試工具能跑(第一個真正的單元測試由 T-003 加)｜新寫｜ACT-01
8. `scripts/serve-static.mjs`｜本機和 e2e 用的靜態伺服器｜只用 `node:http`、`node:fs`,把 `out/` 當根目錄;路徑結尾是 `/` 就回該資料夾的 `index.html`;找不到回 `out/404.html` 和狀態 404;路徑解析後必須等於 `out` 或以 `out` 加路徑分隔符開頭,否則 404(擋 `..` 和 `out2` 這類同層資料夾);網址解碼失敗回 400、伺服器不中斷;埠號讀參數,預設 3100｜新寫,放 `scripts/`｜ACT-04、ERR-02
9. `playwright.config.ts`、`tests/e2e/smoke.spec.ts`｜e2e｜`webServer` 跑 `npm run build && node scripts/serve-static.mjs 3100`;只跑 Chromium;測 UI-01、UI-02、UI-03|沿用 `~/code/task-board/playwright.config.ts` 的 webServer 寫法｜UI-01～03
10. `.github/workflows/ci.yml`｜推送和 PR 時的檢查｜觸發:push 到 `main`、所有 PR;權限 `contents: read`;`actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1`(v7.0.1)、`actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`(v7.2.0,`node-version-file: .nvmrc`、`cache: npm`);步驟 `npm ci` → typecheck → lint → test:unit → audit → `npx playwright install --with-deps chromium` → test:e2e(含打包;使用者決定 CI 也跑 e2e,單的需求 4 已補)|新寫|ACT-05
11. `.github/dependabot.yml`｜漏洞與版本檢查｜`npm` 和 `github-actions` 兩個生態系,每週檢查,`open-pull-requests-limit: 0`(只收漏洞修補 PR,不收一般版本更新)｜新寫｜ACT-06
12. `README.md`、`app/README.md`、`scripts/README.md`、`tests/README.md`｜說明｜README:專案一句話、安裝(`nvm use`、`npm ci`)、啟動、檢查指令、資料夾分工、部署方式;資料夾 README 照 `coding-rules.md`「資料夾的 README」|沿用 `~/code/task-board/README.md` 的段落|UI-01
13. GitHub(驗證時,推送前再問一次)｜公開 repo|`gh repo create engineer-reborn-map --public --source . --remote origin`;`gh api -X PUT repos/<帳號>/engineer-reborn-map/vulnerability-alerts`;`gh api -X PUT repos/<帳號>/engineer-reborn-map/automated-security-fixes`;推 `main` 和 `feat/T-001-skeleton`,開 PR,看 CI 跑完|—|ACT-05
14. Cloudflare Pages(使用者自己登入操作,我給步驟)｜部署|Workers & Pages → 建立 → Pages → 連 GitHub repo;建置指令 `npm run build`、輸出資料夾 `out`、環境變數 `NODE_VERSION=22`;主分支 `main`|—|ACT-07
15. `docs/tech-v1.md`、`.claude/project.json`｜回寫|「要先試做」第一列填結果;決策紀錄加一行;`project.json` 補 `commands`:`install` = `npm ci`、`dev` = `npm run dev`、`check` = [`npm run check`]、`test` = `npm run test:e2e`、`build` = `npm run build`;`devServer` = `{ "port": 3000, "url": "http://localhost:3000" }`|—|ACT-08

## 範圍對照

- AC-1 → 作法 1、3、4、12;AC-2 → 作法 1、6、7、9;AC-3 → 作法 6;AC-4 → 作法 10、13、14;AC-5 → 作法 5、9;AC-6 → 作法 10、11;AC-7 → 作法 15
- 會不會改到需求以外的行為:不會(新專案,沒有既有行為)

## 影響範圍

- 工具查到的:不適用(還沒有程式,`project.json` 沒設 `impact.tool`)
- 人工補的:`.claude/project.json` 補 `commands`,之後 `/verify`、`/deliver` 會讀;`docs/tech-v1.md` 試做結果會影響 T-008 的作法

## 作法選擇

- 選了:Leaflet 用 `react-leaflet` + `react-leaflet-cluster`,用 `next/dynamic` 關掉伺服器端產生,只在瀏覽器載入;e2e 用自己寫的 `node:http` 靜態伺服器跑打包結果
- 沒選:`leaflet.markercluster` 直接用(要自己接 React 生命週期,地圖頁那張單得多寫一層);e2e 用 `next dev` 跑(測不到靜態輸出真正的行為);另裝 `serve` 套件當靜態伺服器(多一個套件,技術設計沒列)
- `react-leaflet-cluster` 是技術設計「點合併套件」的具體選擇,版本 4.1.3 支援 React 19 和 react-leaflet 5

## 修改檔案

正式改動:

- [新增] `package.json`、`package-lock.json`、`.nvmrc` — 套件和指令
- [新增] `next.config.ts`、`tsconfig.json` — Next 和型別設定(`next-env.d.ts` 自動產生,不進版本)
- [新增] `eslint.config.mjs` — lint 和引用邊界
- [新增] `app/layout.tsx`、`app/page.tsx` — 根版面、暫時首頁
- [新增] `app/spike-map/page.tsx`、`app/spike-map/_components/SpikeMap.tsx`、`app/spike-map/_components/SpikeMapClient.tsx` — 試做地圖
- [新增] `scripts/serve-static.mjs` — 靜態伺服器
- [新增] `.github/workflows/ci.yml`、`.github/dependabot.yml` — CI 和 Dependabot
- [修改] `.claude/project.json` — 補 commands、devServer
- [修改] `docs/tech-v1.md` — 試做結果、決策紀錄
- [修改] `docs/architecture.md` — lint 第 5 條放行 `scripts/`(plan 審查決定);補「試做頁、暫時頁」放哪、lint 涵蓋範圍和限制(改動審查決定)
- [修改] `.gitignore` — 排除 `*.tsbuildinfo`、`next-env.d.ts`(改動審查,使用者同意)
- [修改] `tickets/T-001.md` — 需求 4、5(plan 審查決定);需求 8 拿掉 cheerio、「不做」補一句(css-what 漏洞,使用者決定)
- [修改] `tickets/T-006.md` — 備註:開工時再裝 cheerio(使用者決定)

測試、文件、展示:

- [新增] `vitest.config.mts`、`tests/unit/smoke.test.ts`
- [新增] `playwright.config.ts`、`tests/e2e/smoke.spec.ts`
- [新增] `README.md`、`app/README.md`、`scripts/README.md`、`tests/README.md`
- [修改] `plan/T-001-plan.md`、`tickets/T-001.md` — 狀態

## 測試項目

### 介面(UI)

- [x] **UI-01** 首頁打得開(AC-1)— 自動 — ✅ 標題和「轉生準備中」都對(佐證:Playwright `✓ UI-01`;來源:打包版靜態檔)。先失敗:`Error: Timed out waiting 180000ms from config.webServer.`(還沒有首頁)
  - 前置:`npm run build` 後用 `scripts/serve-static.mjs` 開在 3100
  - 預期:頁面標題「軟體工程師失業轉生地圖」;看得到「轉生準備中」
  - 判斷:`page.title()` 完全相等;`getByText("轉生準備中")` 可見
  - 佐證:Playwright 結果
- [x] **UI-02** 試做地圖顯示 3 個點並合併(AC-5)— 自動 — ✅ 一開始合併圖示「2」+ 台南 1 點,點合併圖示後 2 個點、0 個合併圖示(佐證:Playwright `✓ UI-02`;來源:打包版,圖磚攔截回空白圖)。先失敗:移走試做頁後 `Error: expect(locator).toHaveText(expected) failed — element(s) not found`
  - 前置:同 UI-01,打開 `/spike-map/`
  - 預期:全台視野時看到一個合併圖示「2」(台北)和一個單獨的點(台南);點合併圖示後,台北顯示 2 個單獨的點、沒有合併圖示
  - 判斷:一開始 `.marker-cluster` 文字等於 `2`、`.spike-dot` 數量等於 1;點 `.marker-cluster` 後等到 `.spike-dot` 數量等於 2、`.marker-cluster` 數量等於 0
  - 佐證:Playwright 結果和截圖
- [x] **UI-03** 試做地圖沒有主控台錯誤、有 OSM 標示(AC-5)— 自動 — ✅ 主控台 0 個 error、標示含 OpenStreetMap(佐證:Playwright `✓ UI-03`;來源:同上)。先失敗:移走試做頁後 `Error: expect(locator).toBeVisible() failed — element(s) not found`
  - 前置:同 UI-02;圖磚請求在測試裡攔截回空白圖(不打外網)
  - 預期:主控台沒有 error;右下角有「OpenStreetMap」
  - 判斷:收集的 `console` error 數量等於 0;`.leaflet-control-attribution` 文字包含 `OpenStreetMap`
  - 佐證:Playwright 結果

### 行為(ACT)

- [x] **ACT-01** 全新複製後裝得起來、檢查全過(AC-1、AC-2)— 手動 — ✅ 另存一份乾淨副本:`npm ci` 0、`npm run check` 0、`npm run test:e2e` 0;`next dev` 後首頁含「轉生準備中」(佐證:指令輸出)
  - 前置:把 repo 複製到 `/private/tmp` 新資料夾
  - 步驟:1. `nvm use` 2. `npm ci` 3. `npm run check` 4. `npm run test:e2e` 5. `npm run dev` 後 `curl -s http://localhost:3000/`
  - 預期:1～4 結束碼 0;第 5 步回應含「轉生準備中」
  - 判斷:結束碼等於 0;`grep -c 轉生準備中` 大於 0
  - 佐證:指令輸出
- [x] **ACT-02** 打包產出靜態檔(AC-2)— 手動 — ✅ `out/index.html`、`out/spike-map/index.html`、`out/404.html` 都在;`/`、`/_not-found`、`/spike-map` 都是 ○ (Static)(佐證:`next build` 輸出)
  - 步驟:`npm run build`
  - 預期:產生 `out/index.html`、`out/spike-map/index.html`、`out/404.html`;沒有 `.next/server` 需要執行的頁面
  - 判斷:三個檔都存在;`next build` 輸出每頁都標「○ (Static)」
  - 佐證:指令輸出
- [x] **ACT-03** lint 邊界五條都會報錯(AC-3)— 手動,弄壞驗證 — ✅ 6 個暫時檔(含 tests/)都 exit=1、報 `no-restricted-imports`、訊息含 docs/architecture.md;`scripts/serve-static.mjs` exit=0;另外用 stdin 驗相對路徑、`@/crawler`、`.mts` 都會擋,`lib/data`、`crawler` 可讀檔;暫時檔已刪(佐證:指令輸出)
  - 前置:每條各建一個暫時檔:`app/_lint-probe.ts` 引用 `@/crawler/x`;`components/ui/_lint-probe.ts` 引用 `@/lib/x`;`lib/_lint-probe.ts` 引用 `@/app/x`;`lib/brands/_lint-probe.ts` 引用 `node:fs`;`app/_lint-probe2.ts` 引用 `node:fs`;`tests/_lint-probe.ts` 引用 `node:fs`;另外確認 `scripts/serve-static.mjs`(用 `node:fs`)lint 不報錯
  - 步驟:`npx eslint <暫時檔>`,看完刪掉暫時檔
  - 預期:每個暫時檔都出現 `no-restricted-imports` 錯誤,訊息提到 `docs/architecture.md`;`scripts/serve-static.mjs` 沒有錯誤
  - 判斷:每個暫時檔的結束碼都不是 0,輸出含 `no-restricted-imports`;`npx eslint scripts/serve-static.mjs` 結束碼 0
  - 佐證:指令輸出
- [x] **ACT-04** 靜態伺服器路徑正確(AC-2)— 手動 — ✅ `/` 200、`/spike-map/` 200、`/abc/` 404 且內容等於 out/404.html(佐證:curl)
  - 步驟:`curl -i` 打 `/`、`/spike-map/`、`/abc/`
  - 預期:前兩個 200,`/abc/` 回 404 和 `out/404.html` 的內容
  - 判斷:狀態碼完全相等
  - 佐證:指令輸出
- [x] **ACT-05** GitHub 檢查流程綠燈(AC-4)— 手動,需要推送 — ✅ PR #1 最新一次(含 audit)CI `check` pass(58s)(佐證:`gh pr checks 1`;來源:GitHub)
  - 前置:作法 13 推上去開 PR
  - 預期:CI 每一步都通過
  - 判斷:`gh pr checks` 全部 pass
  - 佐證:`gh pr checks` 輸出
- [x] **ACT-06** Dependabot 開著、外掛鎖雜湊值(AC-6)— 手動 — ✅ 漏洞警示 API 回 204、自動修補 enabled=true、開著的漏洞 0 筆;ci.yml 2 個 `uses:` 都是 40 字雜湊值(佐證:gh api、grep 輸出)
  - 步驟:1. `gh api repos/<帳號>/engineer-reborn-map/vulnerability-alerts`(開啟漏洞警示)2. 看 `ci.yml` 的 `uses:`
  - 預期:漏洞警示已啟用;每個 `uses:` 後面是 40 字的雜湊值
  - 判斷:API 回 204;`grep -E "uses: .+@[0-9a-f]{40}"` 行數等於 `uses:` 總行數
  - 佐證:指令輸出
- [x] **ACT-07** Cloudflare 自動部署(AC-4)— 手動,需要使用者登入 Cloudflare — ✅ 合併 commit `aa55226`:main 的 CI success;Cloudflare Pages check「Deploy successful」、Latest commit `aa55226`;`engineer-reborn-map.pages.dev` 含「轉生準備中」、`/spike-map/` 200 並畫出地圖和合併點(佐證:gh api check-runs、curl、瀏覽器截圖;來源:正式站)
  - 前置:作法 14 完成;PR 合併到 main
  - 預期:Cloudflare 自動部署;`*.pages.dev` 打開看到「轉生準備中」;`/spike-map/` 看得到地圖
  - 判斷:頁面文字相符;`gh run list --branch main --workflow CI --limit 1 --json conclusion,headSha` 是 success 且 headSha 等於合併 commit;Cloudflare 部署紀錄上的 commit 等於合併 commit
  - 佐證:截圖(頁面、Cloudflare 部署紀錄)、指令輸出
- [x] **ACT-08** 試做結果寫回技術設計(AC-7)— 手動 — ✅ 技術設計「要先試做」第一列改成「成功」,決策紀錄有 2026-12-10 一行(佐證:docs/tech-v1.md diff)
  - 預期:`docs/tech-v1.md`「要先試做」第一列的結果不是「待試」,決策紀錄有一行今天的日期
  - 判斷:`grep` 找得到
  - 佐證:diff

### 異常與邊界(ERR)

- [x] **ERR-01** 地圖程式不進首頁(技術設計品質屬性 3)— 手動 — ✅ 首頁引用的 7 個 JS／CSS 檔都搜不到 leaflet(佐證:grep 輸出)
  - 步驟:打包後在首頁開開發者工具看網路紀錄
  - 預期:沒有載入 Leaflet 相關的程式和 `leaflet.css`
  - 判斷:從 `out/index.html` 取出所有 `<script src>` 和 `<link rel="stylesheet" href>` 指到的檔,逐一 `grep -il leaflet`,結果是空的
  - 佐證:`grep -l leaflet` 輸出
- [x] **ERR-02** 靜態伺服器擋路徑穿越(安全)— 手動 — ✅ `/../package.json` 404、`/../out2/x` 404、`/%E0%A4%A` 400,之後 `/` 仍 200(佐證:curl)
  - 步驟:1. `curl --path-as-is http://localhost:3100/../package.json` 2. `curl -i http://localhost:3100/%E0%A4%A` 3. 再打一次 `/`
  - 預期:1 回 404 不回內容;2 回 400;3 回 200(伺服器沒掛)
  - 判斷:狀態碼完全相等
  - 佐證:指令輸出
- [x] **ERR-03** 打包結果不含金鑰(規格:安全)— 手動 — ✅ 4 個檔有關鍵字,逐一看過都是框架字串(`getAssetToken`、`DOMTokenList`、`x-next-revalidate-tag-token`),沒有金鑰(佐證:grep 輸出)
  - 步驟:`grep -rniE "api[_-]?key|secret|token" out/`
  - 預期:找不到(Next 內建字串除外,逐一看過)
  - 判斷:每筆結果都確認不是金鑰
  - 佐證:指令輸出

- [x] **ERR-04** 套件有已知漏洞時檢查會失敗(規格:安全;使用者在推送後要求補上)— 手動,弄壞驗證 — ✅ 舊 lock 檔 `npm audit --package-lock-only --audit-level=moderate` 結束碼 1、列出 css-what 3 筆;目前 `npm run audit` 結束碼 0、found 0 vulnerabilities;`npm run check` 結束碼 0(佐證:指令輸出)
  - 前置:用 T-001 第一個 commit(`87723e7`,含 cheerio)的 lock 檔
  - 步驟:1. 在暫存資料夾對舊 lock 檔跑 `npm audit --package-lock-only --audit-level=moderate` 2. 目前專案跑 `npm run audit`
  - 預期:1 結束碼不是 0,列出 css-what;2 結束碼 0
  - 判斷:結束碼比對
  - 佐證:指令輸出

### 防呆對照

- 錯誤(打包失敗時不上線):Cloudflare 打包失敗就不發布 → 由 Cloudflare 機制保證(使用者決定不實測),ACT-07 附部署紀錄截圖
- 權限(只有使用者能推主分支):repo 預設只有擁有者有寫入權限 → ACT-06 時順便看 repo 設定
- 安全(不含金鑰):ERR-03;CI 權限 `contents: read` → ACT-05

## 階段紀錄

- S1 開工:從 `main`(第一版規劃文件 `2ebe82a`)切到 `feat/T-001-skeleton`;檔位陪跑(大改動預設)。`.claude/project.json` 沒有 `knowledge.checkedAt`:新專案照技術設計,T-001 完成後才跑 `/onboard`,這次跳過檢查。
- S2 釐清:契約如上;GitHub repo 建在已登入帳號下的公開 repo `engineer-reborn-map`(使用者已同意,推之前再問一次);Cloudflare 帳號建立和連 repo 由使用者自己登入操作。
- S3 plan:plan 審查修正後可做,🔴🟡 全部照改,使用者確認四個決定後核准。作法 15 步(試做地圖標【難】);測試 UI 3、ACT 8、ERR 3,自動 3 條(UI-01～03)
- S4 實作:sonnet 做第 1～4、6～12 步,主對話做第 5、15 步;停下來問 0 次、自己決定 0 次、升級 0 次。主對話另外加了 `reporter`(避免失敗時指令不結束)、`vitest.config.ts` 改名 `.mts`(消除 ESM 警告),都在修改檔案範圍內。
- S5 快速檢查:typecheck、lint、test:unit(1)、e2e(3)全過。UI-02、UI-03 沒有先失敗的佐證(寫測試時試做頁還沒有,agent 沒跑),完整驗證時補。

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:defcf08ff63aec9894ef64fd593b161c6ce16021(本機項目;ACT-05～07 等推送和 Cloudflare)。

## 驗收把關

派 acceptance-reviewer(大改動,過程中有 🔴 → 照規定派)。把關版本:tree:defcf08ff63aec9894ef64fd593b161c6ce16021;第 1 次把關。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 全新複製照 README 裝起來看到空網站 | 不適用 | ✅ 達成 | UI-01、ACT-01 | `README.md`、`app/page.tsx`、`app/layout.tsx`、`package.json`、`.nvmrc` | README 的安裝步驟跟 ACT-01 一致;UI-01 檢查標題和「轉生準備中」 |
| AC-2 型別、lint、單元、e2e 全過 | 不適用 | ✅ 達成 | ACT-01、ACT-02、ACT-04 | `package.json`、`vitest.config.mts`、`playwright.config.ts`、`tests/` | 乾淨副本 `npm run check`、`test:e2e` 結束碼 0;PR 上 CI 通過 |
| AC-3 lint 邊界每條故意違反都報錯 | 不適用 | ✅ 達成 | ACT-03 | `eslint.config.mjs` | 重跑六個違反情境,全部結束碼 1、報 `no-restricted-imports`;`scripts/serve-static.mjs` 結束碼 0 |
| AC-4 推到主分支後 CI 通過、Cloudflare 自動部署、pages.dev 是最新版 | 不適用 | ⚠️ 待確認 → 合併後補驗 ✅(ACT-07) | ACT-05、ACT-07 | `.github/workflows/ci.yml`;Cloudflare 設定 | ACT-07 要合併到 main 後才會部署;ACT-05 綠燈是在 PR 上,main 上的 CI 還沒跑過。合併後補驗:main CI success、Cloudflare 部署的 commit 等於合併 commit、pages.dev 和 `/spike-map/` 打得開 |
| AC-5 打包版試做地圖 3 點、縮小合併成數字、主控台沒錯 | 不適用 | ✅ 達成 | UI-02、UI-03 | `app/spike-map/`、`tests/e2e/smoke.spec.ts:22-47` | 合併數字「2」加一個單獨的點,點開後 2 個點;主控台 error 0 筆 |
| AC-6 Dependabot 已啟用、排程外掛都用雜湊值 | 不適用 | ✅ 達成 | ACT-06 | `.github/dependabot.yml`、`.github/workflows/ci.yml:19-20` | 漏洞警示 204、自動修補 enabled;兩個外掛鎖 40 字雜湊值 |
| AC-7 試做失敗時記下改用備案和原因 | 不適用 | ✅ 達成 | ACT-08 | `docs/tech-v1.md:288`、`docs/tech-v1.md:320` | 試做成功;技術設計寫了「成功」、不採用備案和重新考慮時機 |

- 多做的:不適用(大改動)
- 超出範圍:沒有(腳本結果)
- 影響範圍少列:大改動不在這裡查
- 補充:「打包失敗時不上線」由 Cloudflare 機制保證,使用者決定不實測;實際上 main 第一次建置失敗時沒有部署

## 審查結果

- plan 審查:修正後可做;🔴 6 項全部照改,🟡 5 項全部照改;四個決定照建議(見 review 檔)
- 改動審查:🔴 1(F 組漏副檔名,實測確認,已改);🟡 全部照改;`require`／`import()` 先不處理(使用者決定);沒派架構審的原因:不適用(有派)
- 完整紀錄:plan/T-001-review.md
