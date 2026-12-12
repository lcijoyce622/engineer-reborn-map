---
ticket: T-010
status: shipped
size: 大
mode: 陪跑
branch: feat/T-010-intro
verified: tree:694a4d1f1a7593304eaba54ecff7d6ec3ea30dfc
updated: 2026-12-12
---

# T-010 plan:開場、梗文案、錯誤頁

對應的單:T-010(單放在哪:跑 `python3 ~/code/ai-config/hooks/scripts/card_location.py`)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。實作細節在 `.git/task/T-010/brief.md`。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-10 全部通過,加上 `npm run check` 全過、`npm run test:e2e` 全套(打包版)全過、打包後主控台沒有錯誤。
- 不做(工程面):
  - 不做斷線文案(`copy.offline`):單上沒列,網站是靜態檔,沒有會斷線的請求。
  - 不做載入中輪播:單上「不做」已寫;地圖載入文字維持 `copy.loading[0]`。
  - 不改空結果(`app/_components/list/EmptyResult.tsx`)、地圖錯誤(`app/_components/map/MapOverlays.tsx`)的程式:兩處已經用 `docs/humor.md` 的文案,這張只補測試確認文案跟 `docs/humor.md` 一字不差。
  - `SystemDialog` 只加放角色圖的位置(`hero`),焦點、Esc、遮罩行為不改。
  - 清單頁、關於頁、設計範例頁不出現開場;開場只掛在地圖頁。
  - 不動篩選、清單、詳細面板、地圖模組的行為。
- 分流:大(新流程:開場;新頁面:404;改到共用元件 `SystemDialog`、主題文案型別、e2e 共用設定)。

## 上游對照

- 技術設計「工作拆分」T-010:
  - 開場 → 作法 3～8。
  - 404 → 作法 10。
  - 載入和錯誤文案接上 `theme/` → 已在 T-007、T-008 接好(`EmptyResult.tsx`、`MapOverlays.tsx` 都從 `theme.copy` 拿);這張用作法 1、測試 UI-07、UI-08 確認文案跟 `docs/humor.md` 一致。
- 技術設計其他段落:
  - 狀態「網站,開場」`checking → unseen → showing → dismissed`;打包出來的頁面不含開場,畫面出現後才讀 `localStorage`,讀寫包錯誤處理,讀不到就當 `unseen` → 作法 4、5、6。
  - 模組表「開場與錯誤頁」位置 `app/_components/intro/`、`app/not-found.tsx` → 作法 5、6、10。
  - 測試分層「開場只出現一次」→ ACT-01～ACT-03。
- 要先試做:沒有這張負責的。
- 架構:開場元件、狀態函式放畫面層 `app/_components/intro/`;讀寫「看過」集中在 `introSeen.ts`(架構文件「瀏覽器設定」);「有品牌的職業數」是品牌規則,放品牌領域 `lib/brands/derive.ts`,由打包時跑的 `app/page.tsx` 算好傳進開場元件;彩蛋放版面外框 `app/_components/shell/`;給人看的文字都放 `theme/default/copy.ts`。
- 畫面:線框圖 `design/mockups/v1.html` 的開場頁、空的錯的頁;設計圖 `design/mockups/v1-visual.html` 的開場(地圖上半透明遮罩、提示框置中、兩顆金色「是」、下面一行「略過」小字、四角徽章、軟布條緞帶、旁邊站開場角色)和「找不到頁面」卡片(緞帶標題、logo 圖、內文、「回到地圖」)。用到的既有元件:`SystemDialog`、`Button`(`gold`、`ghostOnDark`)、`Icon`、`Card`(`ribbon`)、`buttonClass`;token 沿用,不新增。新增:`SystemDialog` 的 `hero` 位置。

## 作法

1. `theme/types.ts`、`theme/default/copy.ts`｜`ThemeCopy`、`copy`｜`intro.body` 改「偵測到可轉生的職業 {count} 種。是否接受轉生?」;`notFound` 加 `title: "找不到頁面"`、`pageTitle: "找不到頁面｜軟體工程師失業轉生地圖"`;新增 `easterEggs` 三句(原文照 `docs/humor.md`「小字、彩蛋」)｜沿用 `theme/default/copy.ts:5`、`:23`｜UNIT-06、UI-01、UI-05、UI-06
2. `lib/brands/derive.ts`｜新增 `countIndustries(brands: Brand[]): number`｜回傳資料裡出現過的不同 `industry` 數量｜新寫,放品牌領域,跟 `moneyTierOf` 同檔｜UNIT-07
3. `app/_components/intro/introSeen.ts`｜新增 `readIntroSeen(): boolean`、`markIntroSeen(): void`｜讀:值是 `"1"` 才算看過,讀取丟錯回 `false`;寫:存 `"1"`,丟錯就略過;`clearIntroSeen` 不改｜沿用同檔 `clearIntroSeen` 的 try/catch 寫法｜UNIT-03、ERR-01
4. `app/_components/intro/introStatus.ts`(新增)｜`IntroStatus`、`IntroEvent`、`nextIntroStatus(status, event)`｜`checking` 收到 `seen` → `dismissed`、收到 `unseen` → `unseen`;`unseen` 收到 `reveal` → `showing`;`showing` 收到 `dismiss` → `dismissed`;其他組合不變｜沿用 `app/_components/map/mapStatus.ts` 的寫法(純函式、未定義組合回原狀態)｜UNIT-04
5. 【難】`app/_components/intro/useIntro.ts`(新增)、`IntroDialog.tsx`(新增,`"use client"`)｜`useIntro(): { status, dismiss }`、`IntroDialog({ open, jobCount, onDismiss })`｜`useIntro`:`useReducer(nextIntroStatus, "checking")`;掛上後讀 `readIntroSeen()` 送 `seen`/`unseen`;`unseen` 時用 `requestAnimationFrame` 等地圖這一格畫完再送 `reveal`;`dismiss` 先 `markIntroSeen()` 再送 `dismiss`。`IntroDialog` 只管畫:`open` 時顯示 `SystemDialog`,兩顆「是」、「略過」、Esc 都呼叫 `onDismiss`;內文 `fillCopy(intro.body, { count: jobCount })`｜沿用 `app/design/_components/OverlaySection.tsx:50-73` 的按鈕排法、`app/_components/fillCopy.ts`｜UI-01、ACT-01～ACT-05、ERR-01、ERR-02
6. `app/page.tsx`、`app/_components/map/MapView.tsx`｜`HomePage`、`MapView`｜`page.tsx` 傳 `jobCount={countIndustries(brands)}` 給 `MapView`;`MapView` 呼叫 `useIntro()`,傳給 `MapScreen` 的 `brand` 改成 `intro.status === "dismissed" ? brand : null`(開場還沒關、或還在讀紀錄時不開品牌面板;使用者 2026-12-12 決定:先開場、關掉後才開面板),並在 `MapScreen` 後面畫 `<IntroDialog open={intro.status === "showing"} jobCount={jobCount} onDismiss={intro.dismiss} />`;打包時狀態是 `checking`,HTML 不含提示框｜沿用同檔 `loadBrands()` 的結果、`MapView.tsx` 既有的 `useBrandUrl`｜UI-01、ACT-06、ACT-08、ACT-09
7. `components/ui/SystemDialog.tsx`｜`SystemDialogProps` 加 `hero?: ReactNode`｜有給才畫:手機和平板(未滿 1024px)放在標題上面、寬 96px 置中;1024px 以上改成絕對定位站在提示框左邊、寬 160px、底邊對齊提示框底邊、左邊距提示框 `-left-[176px]`;外層 `aria-hidden`、標記 `data-dialog-hero`;沒給時畫面跟現在一樣｜沿用同檔 `ornament` 的「頁面傳圖,元件不拿主題素材」寫法｜UI-02、UI-03
8. `app/_components/intro/IntroDialog.tsx`｜同作法 5｜`hero` 傳 `<Icon src={theme.assets.hero} alt="" width={160} />`,`ornament` 傳 `medallion`(同範例頁)｜沿用 `OverlaySection.tsx:55`｜UI-03
9. `app/design/_components/OverlaySection.tsx`｜範例頁的系統提示｜內文改 `fillCopy(intro.body, { count: INDUSTRY_IDS.length })`,加 `hero` 範例｜沿用 `@/theme` 匯出的 `INDUSTRY_IDS`;`fillCopy` 用相對路徑 `../../_components/fillCopy`(同 `app/list/page.tsx:4` 的寫法)｜UI-10
10. `app/not-found.tsx`(新增)｜`NotFound`、`metadata`｜`metadata.title = notFound.pageTitle`;內容照設計圖:外層 `main` 置中、上下 `py-16`,`Card ribbon={notFound.title} className="w-full max-w-sm"`;卡片裡再包一層 `div className="flex flex-col items-center gap-4 pt-8 text-center"`(對齊和留白寫在內層,不跟 `Card` 自帶的 `text-left`、`p-4` 搶),裡面 `Icon src={theme.assets.logo}` 寬 96、`notFound.body`、`Link href={ROUTES.map}` 用 `buttonClass()` 顯示 `notFound.action`;打包成 `out/404.html`｜沿用 `app/_components/list/EmptyResult.tsx` 的排法、`app/_components/links.ts` 的 `ROUTES.map`｜UI-04、UI-05、ERR-04
11. `app/_components/shell/easterEgg.ts`(新增)｜`pickIndex(random: number, length: number): number`｜`Math.min(length - 1, Math.floor(random * length))`,`length` 是 0 回 0｜新寫,放外框模組｜UNIT-05
12. 【難】`app/_components/shell/FooterEasterEgg.tsx`(新增,`"use client"`)｜`FooterEasterEgg()`｜打包時輸出第一句;進到瀏覽器後用 `useSyncExternalStore`(伺服器快照回 0、瀏覽器快照回模組裡算一次的 `pickIndex(Math.random(), n)`)換成隨機一句;`<p data-shell="easter-egg" className="w-full type-caption text-secondary md:ml-auto md:w-auto">`(手機自己一行;768px 以上跟連結同一列靠右,頁尾高度不變)｜沿用 `app/_components/useIsMobile.ts` 的 `useSyncExternalStore` 寫法;小字顏色用 `text-secondary`(同 `SiteFooter.tsx`)｜UI-06、REG-02、REG-03
13. `app/_components/shell/SiteFooter.tsx`｜`SiteFooter`｜連結那一列最後加 `<FooterEasterEgg />`｜沿用同檔｜UI-06、REG-02
14. `playwright.config.ts`｜`use.storageState`｜預設帶「看過開場」(`origins: [{ origin: BASE_URL, localStorage: [{ name: "reborn-map:intro-seen", value: "1" }] }]`),既有測試開地圖頁不會被提示框擋住;開場測試自己用 `test.use({ storageState: { cookies: [], origins: [] } })` 清空｜新寫｜REG-01
15. `tests/unit/theme.test.ts`｜既有 UNIT-01、UNIT-02 名字不改;UNIT-02 裡的 `intro.body` 斷言改成新原文;新增一條 UNIT-06,`empty.body`、`mapError.body`、`notFound.body`、`easterEggs` 跟 `docs/humor.md` 原文逐字比對｜沿用同檔｜UNIT-06、UI-07、UI-08
16. 文件｜`app/_components/intro/README.md`、`app/_components/shell/README.md`、`app/README.md`、`components/README.md`、`theme/README.md`、`tests/README.md`、`lib/brands/README.md`;`docs/tech-v1.md` 共用接口補 `readIntroSeen`、`markIntroSeen`、`nextIntroStatus`、`countIndustries`;`docs/design.md` 系統提示框補 `hero`;`docs/pitfalls.md` 補一列「e2e 預設帶看過開場」｜照 `~/code/ai-config/skills/task/references/coding-rules.md`「資料夾的 README」｜—

## 範圍對照

- 每個作法對應哪條驗收條件:
  - AC-1 → 作法 1、2、5、6、8
  - AC-2 → 作法 3、5
  - AC-3 → 作法 3、5(重看開場按鈕 T-004 已做,這張只測)
  - AC-4 → 作法 4、5
  - AC-5 → 作法 3、5
  - AC-6 → 作法 10
  - AC-7 → 作法 1、15(程式 T-007、T-008 已接)
  - AC-8 → 作法 5、6(焦點、Esc 由 `SystemDialog` 既有行為處理;從品牌連結進站時開場關掉前不開面板,不會兩個框搶 Esc 和焦點)
  - AC-9 → 作法 7
  - AC-10 → 既有全域「減少動態」規則(`app/globals.css:254`)
  - 需求 5 小字彩蛋 → 作法 1、11、12、13
- 會不會改到需求以外的行為:
  - 會:每一頁頁尾多一行小字(需求 5,使用者 2026-12-12 決定放頁尾);頁尾變高一行。
  - 會:設計範例頁的系統提示內文多了數字、多了角色圖(作法 9,讓範例跟正式畫面一致)。
  - 會:e2e 預設帶「看過開場」(作法 14);只影響測試,不影響網站。
  - 會:從品牌連結進站時,品牌面板等開場關掉才打開;回訪者的面板晚一張畫面的時間才開(作法 6,使用者 2026-12-12 決定)。

## 影響範圍

- 工具查到的:專案沒設 `impact.tool`,改用全文搜尋。
  - `SystemDialog`:只有 `app/design/_components/OverlaySection.tsx` 用(這張加的 `IntroDialog` 是第二個)。
  - `theme.copy.intro`:`OverlaySection.tsx`、`tests/e2e/design.spec.ts:242,244,288`、`tests/unit/theme.test.ts:33-35`。
  - `introSeen.ts`:`app/_components/shell/ReplayIntroButton.tsx`、`tests/e2e/shell.spec.ts`(T-004 的 ACT-04、ERR-03、ERR-04)。
  - `SiteFooter.tsx`:`app/layout.tsx`;`tests/e2e/shell.spec.ts` UI-06 量頁尾不被分頁擋住。
  - `lib/brands/derive.ts`:新增函式,不改既有函式。
- 人工補的:
  - 潛規則表「手機底部分頁 `pb-16`」:頁尾變高不影響 `pb-16`,UI-06 迴歸會量(REG-02)。
  - 潛規則表「減少動態全域規則」:AC-10 靠它,不拿掉(ERR-02)。
  - 潛規則表「電腦版頁面高度 `100dvh-9.125rem`」:這個數字扣的是頁尾高度,頁尾變高一行會讓地圖頁、清單頁多出捲軸 → 作法 12 的彩蛋在電腦版(`md:` 以上)跟連結同一列放在右邊、不換行,頁尾高度不變;手機版換到下一行(手機沒用這個高度)。REG-03 量。
  - 所有開地圖頁 `/` 的 e2e(`map.spec.ts`、`shell.spec.ts`、`smoke.spec.ts`、`fees.spec.ts`、`list.spec.ts` 開地圖頁的幾條)都會被開場擋住 → 作法 14 統一處理。

## 作法選擇

- 選了:開場掛在地圖頁,狀態用單一狀態值走 `checking → unseen → showing → dismissed`;職業數用「資料裡有品牌的職業數」(使用者 2026-12-12 決定);彩蛋放頁尾隨機一句(使用者 2026-12-12 決定);角色圖用 `SystemDialog` 新的 `hero` 位置。
- 沒選:
  - 職業數用全部定義的 18 種:會把還沒有品牌的職業也算進去,點進去篩出來是空的。
  - 彩蛋放空結果和地圖錯誤卡片下:平常用的人幾乎看不到。
  - 角色圖由開場元件自己在提示框外面疊一張圖:要知道提示框的寬度和位置才能對齊,提示框改尺寸就會跑掉。
  - 開場掛在根版面 `app/layout.tsx`(每一頁都會跳):單上寫「之後打開直接進地圖」「下次進地圖頁再出現」,開場只屬於地圖頁;掛在根版面,從清單頁進站也會跳。
  - 彩蛋用 `useState` + `useEffect` 換句子:React lint 規則不允許在 effect 裡直接設狀態;`useSyncExternalStore` 能讓打包版和瀏覽器版各給一個值,不報錯。

## 階段紀錄

- S1 開工:從 `dev` 切 `feat/T-010-intro`;單寫小,S2 判成大(新流程、新頁面),檔位陪跑。
- S2 釐清:三題使用者 2026-12-12 決定:N 算有品牌的職業數、彩蛋放頁尾隨機一句、單上「待問」新手村那條刪掉(單已改)。
- S3 plan:作法 16 步(開場狀態、角色圖位置、404、頁尾彩蛋、e2e 預設看過開場);測試分介面、狀態、行為、異常、單元、迴歸六類。plan 審查修正後可做,使用者 2026-12-12 決定全部照改、品牌連結進站先開場再開面板,確認開工。
- S4 實作:sonnet 照實作清單做作法 1、2、3、4、7、9、10、11、14、15 和測試;主對話做作法 5、6、12、13、16。停下來問 0 次、自己決定 2 次(UNIT-06 讀 `docs/humor.md` 改用 `?raw`、要在 `tests/raw-imports.d.ts` 補宣告;回訪者測試的網址寫死 `http://localhost:3100`)、升級 0 次。
- S5 快速檢查:`npm run check` 全過(單元 535 條、0 個漏洞);打包版 e2e 這張和受影響的 116 條全過。
- S6 審查:三份改動審查沒有 🔴;🟡 使用者決定全部照改,已改。
- S5 完整驗證:全部勾完;畫面測試的先失敗用 dev 原版跑新測試(18 條失敗),原版本來就會過的 4 條用弄壞驗證證明;全套 e2e 116 條、單元 535 條全過。

## 自己決定的事

- 作法 15:UNIT-06 要逐字比對 `docs/humor.md`,lint 不准測試讀檔,改用 `?raw` 引入,在 `tests/raw-imports.d.ts` 補 `*.md?raw` 宣告｜為什麼:不寫死一份原文副本,文件改了測試會跟著抓到｜錯了的代價:多改一個測試型別宣告檔(不在原本修改檔案清單,等使用者決定)
- 測試 ACT-06、ACT-09:回訪者狀態的網址寫死 `http://localhost:3100`｜為什麼:跟 `playwright.config.ts` 的 `BASE_URL` 同值,設定檔沒有匯出常數｜錯了的代價:改測試埠號時這裡要一起改

## 修改檔案

正式改動:

- [修改] `theme/types.ts` — `intro.body` 帶 `{count}`;`notFound` 加 `title`、`pageTitle`;新增 `easterEggs`
- [修改] `theme/default/copy.ts` — 同上的文案
- [修改] `lib/brands/derive.ts` — 新增 `countIndustries`
- [修改] `app/_components/intro/introSeen.ts` — 新增 `readIntroSeen`、`markIntroSeen`
- [新增] `app/_components/intro/introStatus.ts` — 開場狀態函式
- [新增] `app/_components/intro/useIntro.ts` — 開場狀態和關閉
- [新增] `app/_components/intro/IntroDialog.tsx` — 開場提示框
- [修改] `app/page.tsx` — 算職業數傳給地圖頁
- [修改] `app/_components/map/MapView.tsx` — 掛上開場、開場關掉前不開品牌面板
- [修改] `components/ui/SystemDialog.tsx` — 加 `hero`
- [新增] `app/not-found.tsx` — 404 頁
- [新增] `app/_components/shell/easterEgg.ts` — 隨機挑一句
- [新增] `app/_components/shell/FooterEasterEgg.tsx` — 頁尾彩蛋
- [修改] `app/_components/shell/SiteFooter.tsx` — 放彩蛋
- [修改] `app/design/_components/OverlaySection.tsx` — 範例的系統提示改用 `IntroDialog`

測試、文件、展示:

- [修改] `playwright.config.ts` — 預設帶看過開場
- [新增] `tests/e2e/introState.ts` — e2e 埠號、網址、看過／沒看過開場的瀏覽器紀錄(改動審查後新增,使用者同意)
- [修改] `tests/raw-imports.d.ts` — 補 `*.md?raw` 宣告(使用者同意)
- [修改] `.gitignore` — 擋 `.vitest/`(使用者同意)
- [修改] `docs/architecture.md` — 「新東西放哪」加 404、開場流程(使用者同意)
- [新增] `tests/e2e/intro.spec.ts` — 開場
- [新增] `tests/e2e/not-found.spec.ts` — 404、彩蛋
- [新增] `tests/unit/intro.test.ts` — 讀寫看過、開場狀態、隨機挑句
- [修改] `tests/unit/brands-derive.test.ts` — `countIndustries`
- [修改] `tests/unit/theme.test.ts` — 文案原文比對
- [修改] `tests/e2e/design.spec.ts` — 範例頁內文有數字
- [修改] `app/_components/intro/README.md`、`app/_components/map/README.md`、`app/_components/shell/README.md`、`app/README.md`、`components/README.md`、`theme/README.md`、`tests/README.md`、`lib/brands/README.md` — 檔案和接口
- [修改] `docs/tech-v1.md` — 共用接口
- [修改] `docs/design.md` — 系統提示框 `hero`
- [修改] `docs/pitfalls.md` — e2e 預設看過開場

## 測試項目

e2e 用範例資料 `data/fixtures/brands.sample.json`(18 種職業都有品牌,開場數字是 18)。開場測試用 `test.use({ storageState: { cookies: [], origins: [] } })` 從沒看過開場開始。「看過」的鍵 `reborn-map:intro-seen`、值 `"1"`。

### 介面(UI)

- [x] **UI-01** 第一次進站先看到地圖再跳出提示(AC-1)｜自動 — ✅ 打包版原始碼有地圖區、沒有提示框;打開後提示框、內文「偵測到可轉生的職業 18 種。是否接受轉生?」、兩顆「是」一顆「略過」、角色圖都在(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截;截圖:電腦版開場)。先失敗:dev 原版跑新測試:`expect(locator).toBeVisible() failed`(沒有提示框)
  - 前置:沒有任何瀏覽器紀錄;1280×800
  - 預期:地圖區 `[data-map-area]` 先出現;接著出現 `role=dialog`、名稱「你已被 AI 取代。」;內文「偵測到可轉生的職業 18 種。是否接受轉生?」;兩顆「是」、一顆「略過」;提示框裡有角色圖
  - 判斷:1. `request.get("/")` 拿回打包出來的頁面原始碼,含 `data-map-area`、不含 `role="dialog"`(打包版不含開場) 2. 打開頁面後 `role=dialog` 可見 3. 內文用 `dialog.getByText("偵測到可轉生的職業 18 種。是否接受轉生?", { exact: true })` 可見 4. 「是」按鈕數量等於 2,「略過」1 顆 5. `[data-dialog-hero] img` 存在
  - 佐證:測試輸出、截圖
- [x] **UI-02** 手機尺寸提示框不超出畫面、按鈕好按(AC-9)｜自動 — ✅ 375×812 提示框四邊在畫面內、三顆按鈕都 ≥ 44px(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截;截圖:手機版開場)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置:375×812,沒有紀錄
  - 預期:提示框四邊都在畫面內;三顆按鈕高度至少 44px
  - 判斷:`boundingBox()` 的 x ≥ 0、y ≥ 0、x+width ≤ 375、y+height ≤ 812;每顆按鈕 height ≥ 44
  - 佐證:測試輸出、截圖
- [x] **UI-03** 角色圖位置(AC-1)｜自動 — ✅ 1280 寬角色圖在框左邊;375 寬角色圖(96×144)在標題上面(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截;截圖兩張)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置:沒有紀錄;分別在 1280×800 和 375×812 打開
  - 預期:1280 寬時角色圖在提示框框身左邊;375 寬時角色圖在標題上面
  - 判斷:用 `[data-dialog-hero]` 量角色圖、`role=dialog` 量框身、`role=heading` 量標題。1280:角色圖 `x + width` ≤ 框身 `x`;375:角色圖 `y + height` ≤ 標題 `y`,且角色圖 x ≥ 0
  - 佐證:測試輸出、截圖
- [x] **UI-04** 打開 `/abc` 顯示 404 頁(AC-6)｜自動 — ✅ `/abc` 回 404,看到「找不到頁面」、內文、「回到地圖」,點了回 `/`(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截;截圖:404 頁)。先失敗:dev 原版跑新測試:`Cannot read properties of undefined`(原版沒有 404 標題文案)
  - 前置:打包版
  - 預期:回應狀態 404;看到「找不到頁面」、「此頁面已被 AI 優化掉了。」、「回到地圖」;按「回到地圖」到 `/`
  - 判斷:`response.status()` 等於 404;文字用 `getByText` 完整比對;點了之後 `new URL(page.url()).pathname` 等於 `/`
  - 佐證:測試輸出
- [x] **UI-05** 404 頁的分頁標題(AC-6)｜自動 — ✅ 分頁標題「找不到頁面｜軟體工程師失業轉生地圖」(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toHaveTitle(expected) failed`
  - 前置:打開 `/abc`
  - 預期:標題「找不到頁面｜軟體工程師失業轉生地圖」
  - 判斷:`toHaveTitle` 完整比對
  - 佐證:測試輸出
- [x] **UI-06** 頁尾有一句彩蛋(需求 5)｜自動 — ✅ `/`、`/list/`、`/about/` 頁尾都是三句彩蛋之一(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`(沒有彩蛋)
  - 前置:看過開場;分別打開 `/`、`/list`、`/about`
  - 預期:`[data-shell="easter-egg"]` 的文字是 `docs/humor.md` 三句之一
  - 判斷:文字在 `theme.copy.easterEggs` 陣列裡(`toContain`);陣列內容由 UNIT-06 跟 `docs/humor.md` 比對
  - 佐證:測試輸出
- [x] **UI-07** 空結果顯示 `docs/humor.md` 的文案(AC-7)｜自動 — ✅ UNIT-06 逐字比對 `docs/humor.md` 通過;既有 `list.spec.ts`、`map.spec.ts` 空結果兩條通過(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料、佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:見 UNIT-06
  - 前置:既有 `tests/e2e/list.spec.ts:381`、`map.spec.ts:312` 已驗畫面顯示 `copy.empty.body`
  - 預期:`copy.empty.body` 等於「這個條件下連一間店都沒有。你可能是開拓者,或條件太嚴格了。」
  - 判斷:UNIT-06 逐字比對;加上既有兩條 e2e 通過
  - 佐證:測試輸出
- [x] **UI-08** 圖磚被擋顯示 `docs/humor.md` 的文案(AC-7)｜自動 — ✅ UNIT-06 逐字比對通過;既有 `map.spec.ts` 圖磚被擋那條通過(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料、佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:見 UNIT-06
  - 前置:既有 `tests/e2e/map.spec.ts:211` 已驗擋掉圖磚時顯示 `copy.mapError.body`
  - 預期:`copy.mapError.body` 等於「地圖暫時打不開(在我的電腦上是可以跑的)。先用清單看看?」
  - 判斷:UNIT-06 逐字比對;加上既有那條 e2e 通過
  - 佐證:測試輸出
- [x] **UI-09** 跟設計圖並排截圖(上游:線框圖)｜手動 — ✅ 電腦版開場(角色站框左邊、兩顆金色「是」、下面「略過」、四角徽章、緞帶)、404 卡片跟 `design/mockups/v1-visual.html` 排版一致;手機版開場設計圖沒畫,角色在標題上面,截圖已傳給使用者(佐證:瀏覽器截圖三張;來源:打包版範例資料)
  - 前置:打包版;開場 1280×800、375×812;404 1280×800
  - 預期:跟 `design/mockups/v1-visual.html` 開場頁、空的錯的頁的「找不到頁面」排版一致(手機版開場設計圖沒畫,截圖給使用者確認)
  - 判斷:並排截圖,排版位置一致
  - 佐證:對照截圖
- [x] **UI-10** 範例頁的系統提示內文帶數字(作法 9)｜自動 — ✅ 範例頁內文「偵測到可轉生的職業 18 種。是否接受轉生?」(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toHaveText(expected) failed`(原版是「是否接受轉生?」)
  - 前置:打開 `/design`,按「打開系統提示」
  - 預期:內文「偵測到可轉生的職業 18 種。是否接受轉生?」,不出現 `{count}`
  - 判斷:`toHaveText` 完整比對(18 = `INDUSTRY_IDS.length`)
  - 佐證:測試輸出

### 狀態(STATE)

- [x] **STATE-01** 狀態 × 操作(AC-2、AC-4)｜自動(UNIT-04) — ✅ 狀態表逐一比對通過(UNIT-04;佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`Cannot find module .../introStatus`
  - 前置:`nextIntroStatus` 逐一組合
  - 預期:`checking`+`seen` → `dismissed`;`checking`+`unseen` → `unseen`;`unseen`+`reveal` → `showing`;`showing`+`dismiss` → `dismissed`;`dismissed`+任何事件 → `dismissed`;`checking`+`reveal` → `checking`;`checking`+`dismiss` → `checking`;`unseen`+`seen` → `unseen`;`showing`+`seen` → `showing`
  - 判斷:`toBe` 逐一比對
  - 佐證:測試輸出

### 行為(ACT)

- [x] **ACT-01** 按第一顆「是」關閉、重新整理不再出現(AC-2)｜自動 — ✅ 按第一顆「是」提示框關閉、紀錄 `"1"`、重新整理不再出現(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置:沒有紀錄,打開 `/`
  - 步驟:1. 等提示框出現 2. 按第一顆「是」 3. 重新整理,等 `[data-map-area]` 出現後再等 1 秒
  - 預期:1. 提示框消失 2. `localStorage` 的 `reborn-map:intro-seen` 是 `"1"` 3. 重新整理後沒有提示框
  - 判斷:`toHaveCount(0)` 查 `role=dialog`;`page.evaluate` 讀 `localStorage` 完整比對
  - 佐證:測試輸出
- [x] **ACT-02** 按第二顆「是」(AC-2)｜自動 — ✅ 同 ACT-01,按第二顆「是」(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置、步驟、預期、判斷:同 ACT-01,步驟 2 改按第二顆「是」
  - 佐證:測試輸出
- [x] **ACT-03** 按「略過」(需求 2)｜自動 — ✅ 同 ACT-01,按「略過」(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置、步驟、預期、判斷:同 ACT-01,步驟 2 改按「略過」
  - 佐證:測試輸出
- [x] **ACT-04** 重看開場(AC-3)｜自動 — ✅ 按頁尾「重看開場」回到 `/`,提示框再出現(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:原版沒有開場,測試失敗
  - 前置:沒有紀錄,打開 `/`,按「是」關掉提示框
  - 步驟:1. 按頁尾「重看開場」
  - 預期:回到 `/`,提示框再出現
  - 判斷:pathname 等於 `/`;`role=dialog` 名稱「你已被 AI 取代。」可見
  - 佐證:測試輸出
- [x] **ACT-05** 只用鍵盤(AC-8)｜自動 — ✅ 焦點在第一顆「是」;Enter、Esc 都能關閉並記下看過(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置:沒有紀錄,打開 `/`
  - 步驟:1. 等提示框出現 2. 按 Enter 3. 清掉紀錄重新整理 4. 等提示框出現 5. 按 Esc
  - 預期:1. 焦點在第一顆「是」 2. 提示框關閉、紀錄是 `"1"` 5. 提示框關閉、紀錄是 `"1"`
  - 判斷:`document.activeElement` 等於第一顆「是」;關閉用 `toHaveCount(0)`;紀錄完整比對
  - 佐證:測試輸出
- [x] **ACT-06** 回訪者不會閃一下提示(AC-4)｜自動 — ✅ 帶看過紀錄打開 `/`,從頭到尾沒出現提示框(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。弄壞驗證(第 1 種:原版本來就會過):讀紀錄改成永遠當沒看過 → 這條失敗
  - 前置:預設設定(帶看過開場);init script 用 `MutationObserver` 記錄有沒有出現過 `[role=dialog]`
  - 步驟:1. 打開 `/` 2. 等 `[data-map-area]` 出現後再等 1 秒
  - 預期:從頭到尾沒有出現過提示框
  - 判斷:init script 記的旗標是 `false`
  - 佐證:測試輸出
- [x] **ACT-07** 清單頁、關於頁不出現開場(作法 6)｜自動 — ✅ 沒有紀錄打開 `/list/`、`/about/` 都沒有提示框(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。弄壞驗證(第 1 種):清單畫面也掛開場 → 這條失敗 `toHaveCount(expected) failed`
  - 前置:沒有紀錄
  - 步驟:1. 打開 `/list` 等 1 秒 2. 打開 `/about` 等 1 秒
  - 預期:都沒有提示框
  - 判斷:`role=dialog` `toHaveCount(0)`
  - 佐證:測試輸出

- [x] **ACT-08** 第一次來的人從品牌連結進站:先開場、關掉後才開面板(使用者 2026-12-12 決定)｜自動 — ✅ 沒有紀錄打開 `/?brand=pearl-lab`:只有開場、焦點在第一顆「是」;按 Esc 後開場關、珍奶實驗室面板打開(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置:沒有紀錄;範例品牌 `pearl-lab`(珍奶實驗室)
  - 步驟:1. 打開 `/?brand=pearl-lab` 2. 等提示框出現 3. 按 Esc
  - 預期:2. 只有開場提示框,沒有品牌面板;焦點在第一顆「是」 3. 開場關閉,品牌面板打開
  - 判斷:2. `role=dialog` 名稱「珍奶實驗室」`toHaveCount(0)`;`document.activeElement` 是第一顆「是」 3. `role=dialog` 名稱「你已被 AI 取代。」`toHaveCount(0)`、名稱「珍奶實驗室」可見
  - 佐證:測試輸出
- [x] **ACT-09** 回訪者從品牌連結進站:直接開面板(迴歸)｜自動 — ✅ 帶看過紀錄打開 `/?brand=pearl-lab`,直接開面板、沒有開場(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。弄壞驗證(第 1 種):讀紀錄永遠當沒看過 → 這條失敗 `toBeVisible() failed`
  - 前置:預設設定(帶看過開場)
  - 步驟:1. 打開 `/?brand=pearl-lab`
  - 預期:品牌面板打開,沒有開場
  - 判斷:`role=dialog` 名稱「珍奶實驗室」可見;名稱「你已被 AI 取代。」`toHaveCount(0)`
  - 佐證:測試輸出

### 異常與邊界(ERR)

- [x] **ERR-01** 瀏覽器擋儲存:每次都出現、不報錯、不卡住(AC-5)｜自動 — ✅ 擋掉儲存:提示框出現、按「是」關閉、重新整理又出現,全程沒有頁面錯誤和主控台錯誤(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
  - 前置:init script 把 `Storage.prototype.getItem`、`setItem`、`removeItem` 改成丟錯;收集 `pageerror` 和主控台錯誤
  - 步驟:1. 打開 `/` 2. 按「是」 3. 重新整理
  - 預期:1. 提示框出現 2. 提示框關閉 3. 提示框又出現;全程沒有頁面錯誤和主控台錯誤
  - 判斷:每步用 `role=dialog` 可見／`toHaveCount(0)`;錯誤陣列長度 0
  - 佐證:測試輸出
- [x] **ERR-02** 減少動態:開場沒有動畫(AC-10)｜自動 — ✅ 減少動態時提示框和遮罩動畫時長 ≤ 0.00001 秒、沒有位移、不透明度 1(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`;弄壞驗證(第 2 種:證明是全域減少動態規則在擋):拿掉全域規則的動畫時長 → 這條失敗
  - 前置:`page.emulateMedia({ reducedMotion: "reduce" })`,沒有紀錄
  - 步驟:1. 打開 `/` 2. 等提示框出現
  - 預期:提示框和遮罩的動畫時長被壓到 0.01 毫秒、沒有位移
  - 判斷:提示框一出現就量:`role=dialog` 和它的父層(遮罩)的 `getComputedStyle().animationDuration` 用 `parseFloat` 轉成秒後 ≤ 0.00001;`role=dialog` 的 `transform` 是 `none`、`opacity` 是 `1`(同 `tests/e2e/design.spec.ts` ERR-02 的比法)
  - 佐證:測試輸出
- [x] **ERR-03** 紀錄值不是 `"1"` 當沒看過(作法 3)｜自動(UNIT-03) — ✅ 只有 `"1"` 算看過(UNIT-03;佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`Cannot find module .../introStatus`(同檔一起載入失敗)
  - 前置:假的 `localStorage`
  - 資料:沒有值、`"1"`、`"0"`、`"true"`
  - 預期:只有 `"1"` 回 `true`,其他回 `false`
  - 判斷:`toBe` 逐一比對
  - 佐證:測試輸出
- [x] **ERR-04** 兩層的不存在網址也是 404(AC-6)｜自動 — ✅ `/brands/not-exist` 回 404、顯示 404 內文(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`(原版是 Next 預設 404)
  - 前置:打包版
  - 步驟:打開 `/brands/not-exist`
  - 預期:回應狀態 404,看到「此頁面已被 AI 優化掉了。」
  - 判斷:`response.status()` 等於 404;文字 `getByText` 完整比對
  - 佐證:測試輸出

### 單元(UNIT)

- [x] **UNIT-06** 文案原文(AC-7、需求 5)｜自動 — ✅ 開場內文、空結果、地圖錯誤、404、彩蛋跟 `docs/humor.md` 一字不差(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`expected '是否接受轉生?' to be '偵測到可轉生的職業 {count} 種。是否接受轉生?'`
  - 預期:`intro.body` 是「偵測到可轉生的職業 {count} 種。是否接受轉生?」;`empty.body`、`mapError.body`、`notFound.body` 跟 `docs/humor.md` 同名段落一字不差;`easterEggs` 是「先 Ctrl+C 一間店再說」「從寫 for 迴圈改成炸雞排迴圈」「這不是 bug,是新職業的隱藏功能」
  - 判斷:`toBe`／`toEqual` 完整比對
- [x] **UNIT-07** `countIndustries`(需求 1)｜自動 — ✅ 空陣列 0、三品牌兩職業 2、範例資料 18(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`TypeError: countIndustries is not a function`
  - 資料:空陣列 → 0;三個品牌兩種職業 → 2;範例資料檔 → 18
  - 判斷:`toBe`
- [x] **UNIT-03** `readIntroSeen`、`markIntroSeen`(AC-2、AC-5)｜自動 — ✅ 正常讀寫、讀取丟錯回 false、寫入丟錯不丟出(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`Cannot find module .../introStatus`
  - 資料:假的 `window.localStorage`(正常、`getItem` 丟錯、`setItem` 丟錯)
  - 預期:正常時寫入後讀回 `true`;`getItem` 丟錯回 `false`;`setItem` 丟錯不丟出;加上 ERR-03 的值
  - 判斷:`toBe`;`expect(() => markIntroSeen()).not.toThrow()`
- [x] **UNIT-04** `nextIntroStatus`:同 STATE-01｜自動 — ✅ 同 STATE-01(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`Cannot find module .../introStatus`
- [x] **UNIT-05** `pickIndex`(需求 5)｜自動 — ✅ 0→0、0.5→1、0.9999→2、1→2、長度 0→0(佐證:`npm run check` 單元 535 條全過;來源:假的 localStorage／範例資料)。先失敗:`Cannot find module .../introStatus`(同檔)
  - 資料:`(0, 3)` → 0;`(0.5, 3)` → 1;`(0.9999, 3)` → 2;`(1, 3)` → 2;`(0.5, 0)` → 0
  - 判斷:`toBe`

### 迴歸(REG)

- [x] **REG-01** 全套 e2e(打包版)全過:開地圖頁的既有測試不被開場擋住(作法 14)｜自動 — ✅ 全套 116 條全過,開地圖頁的既有測試沒被開場擋住(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)
- [x] **REG-02** 手機頁尾的彩蛋不被分頁擋住:`tests/e2e/shell.spec.ts` UI-06 通過,另外在 375×812 捲到底,量 `[data-shell="easter-egg"]` 的 `y + height` ≤ 底部分頁的 `y`｜自動 — ✅ 既有 UI-06 通過;375×812 彩蛋下緣不被分頁擋住(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。先失敗:dev 原版跑新測試:`toBeVisible() failed`
- [x] **REG-03** 電腦版地圖頁、清單頁沒有多出整頁捲軸(頁尾高度不變)｜自動:`/` 和 `/list/` 各在 1280×800、768×1024 量 `document.documentElement.scrollHeight` ≤ `innerHeight` — ✅ `/`、`/list/` 在 1280×800、768×1024 都沒有整頁捲軸(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)。弄壞驗證(第 1 種):彩蛋在電腦版改成自己一行 → 這條失敗
- [x] **REG-04** `tests/e2e/design.spec.ts` ACT-04 系統提示框焦點、Esc 仍通過(`SystemDialog` 加 `hero`)｜自動 — ✅ `design.spec.ts` ACT-04 提示框焦點、Esc 通過(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)
- [x] **REG-05** `tests/e2e/shell.spec.ts` T-004 的重看開場三條(ACT-04、ERR-03、ERR-04)仍通過｜自動 — ✅ `shell.spec.ts` ACT-04、ERR-03、ERR-04 通過(佐證:`npm run test:e2e` 打包版 116 條全過;來源:範例資料、圖磚攔截)

### 防呆對照

- 狀態與流程:單一狀態值 `nextIntroStatus` → STATE-01、UNIT-04
- 錯誤(瀏覽器擋儲存):`readIntroSeen`、`markIntroSeen` 包 try/catch → ERR-01、UNIT-03
- 顯示(768px 以下手機版):`SystemDialog` 寬 `min(92vw,420px)`、角色圖未滿 1024px 放標題上面 → UI-02、UI-03
- 體驗(鍵盤):焦點在第一顆「是」、Enter／Esc 關閉 → ACT-05
- 體驗(動態):全域減少動態規則 → ERR-02

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:694a4d1f1a7593304eaba54ecff7d6ec3ea30dfc(`npm run check`、打包版 `npm run test:e2e` 全套 116 條)。

## 驗收把關

派 `acceptance-reviewer`(大改動;依據:實作有自己決定的事、審查之後改過 plan)。把關版本:tree:694a4d1f1a7593304eaba54ecff7d6ec3ea30dfc;第 1 次把關。

結論:全部達成。單上 10 條驗收條件都有對應的測試、都已勾選,佐證也證明得了那一條。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 | 不適用 | ✅ 達成 | UI-01、UI-03 | `tests/e2e/intro.spec.ts:44`;`app/_components/intro/IntroDialog.tsx`、`useIntro.ts`、`app/page.tsx` | 測試先抓打包出來的頁面原始碼,確認有地圖區、沒有提示框,再確認打開後提示框、內文 18 種、兩顆「是」、一顆「略過」、角色圖都在 |
| AC-2 | 不適用 | ✅ 達成 | STATE-01、ACT-01、ACT-02、UNIT-03 | `tests/e2e/intro.spec.ts:96`;`introSeen.ts`、`introStatus.ts` | 兩顆「是」各自關閉,紀錄寫成 "1",重新整理後不再出現 |
| AC-3 | 不適用 | ✅ 達成 | ACT-04 | `tests/e2e/intro.spec.ts:117`;`SiteFooter.tsx` | 按頁尾「重看開場」後回到 `/`,提示框再出現 |
| AC-4 | 不適用 | ✅ 達成 | STATE-01、ACT-06 | `tests/e2e/intro.spec.ts:166` | 頁面一載入就開始盯著畫面,記錄有沒有出現過提示框,全程都沒有出現 |
| AC-5 | 不適用 | ✅ 達成 | ERR-01、UNIT-03 | `tests/e2e/intro.spec.ts:189`;`introSeen.ts` | 瀏覽器的讀、寫、刪都被弄成會出錯:提示框照樣出現,按了會關,重新整理又出現,沒有任何錯誤 |
| AC-6 | 不適用 | ✅ 達成 | UI-04、UI-05、ERR-04 | `tests/e2e/not-found.spec.ts:18`;`app/not-found.tsx` | `/abc` 回 404,看得到內文和「回到地圖」,按了回 `/`;兩層的網址也一樣 |
| AC-7 | 不適用 | ✅ 達成 | UI-07、UI-08、UNIT-06 | `tests/unit/theme.test.ts:39`;既有 `tests/e2e/list.spec.ts:375`、`tests/e2e/map.spec.ts:207`、`:310` | 單元測試直接讀 `docs/humor.md` 的段落來比文案;畫面上的顯示由既有的空結果、圖磚被擋測試驗。plan 寫的行號跟實際差一兩行,內容對得上 |
| AC-8 | 不適用 | ✅ 達成 | ACT-05 | `tests/e2e/intro.spec.ts:128` | 焦點在第一顆「是」,Enter 和 Esc 都能關閉,也會記下看過 |
| AC-9 | 不適用 | ✅ 達成 | UI-02 | `tests/e2e/intro.spec.ts:60`;`components/ui/SystemDialog.tsx` | 375×812 下提示框四邊都在畫面內,三顆按鈕都至少 44px 高 |
| AC-10 | 不適用 | ✅ 達成 | ERR-02 | `tests/e2e/intro.spec.ts:216` | 提示框和遮罩的動畫時長都接近 0,沒有位移,不透明度是 1;plan 也做過「拿掉全域減少動態規則,這條就失敗」的驗證 |

- 多做的:從品牌連結進站時的先後順序(ACT-08、ACT-09:第一次來的人先看開場,關掉才開品牌面板)。plan 標註是使用者 2026-12-12 決定的,算在範圍內。另有範例頁的系統提示內文加上職業數(UI-10)、頁尾彩蛋(UI-06,對應需求 5),plan 都有列。
- 超出範圍:沒有(腳本比對結果)
- 影響範圍少列:大改動不在這裡查
- 把關沒做到的:打包版 e2e 沒重跑(只確認測試內容和條數 116);沒核對驗證版本;沒打開截圖檔。

## 審查結果

- plan 審查:修正後可做;4 項 🔴 都是實作清單寫得不夠具體,另有「從品牌連結進站」待決定。
- 改動審查:三份都沒有 🔴;🟡 集中在測試殘留檔、範例頁和開場提示框寫了兩份、測試的寫法;使用者 2026-12-12 決定全部照改,已改。
- 完整紀錄:plan/T-010-review.md

## 備註

- 開場只在地圖頁出現;「重看開場」已經會回到地圖頁(T-004)。
