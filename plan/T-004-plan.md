---
ticket: T-004
status: done
size: 大
mode: 陪跑
branch: feat/T-004-shell
verified: tree:8b0d3087ba53453c3c60240e0da0943f077c0835
updated: 2026-12-10
---

# T-004 plan:版面外框

對應的單:[T-004](../tickets/T-004.md)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-6 全部通過;`npm run check`(型別、lint、單元測試、套件漏洞)和 `npm run test:e2e`(含既有的 `design.spec.ts`、`smoke.spec.ts`)全過;`/design/` 套上外框後手機寬度仍不破版、所有按鈕至少 44px。
- 不做(工程面):不做開場本身和讀取／寫入「看過」(T-010,這張只做清掉);不做地圖頁、清單頁內容(T-008、T-007);不改 `components/ui/` 既有元件;不動 `crawler/`、`docs/brand-survey.md`(T-005 範圍);不加套件;不做「跳到主要內容」連結;不改 `next.config.ts`、全域斷點;不建使用手冊(專案沒有 `docs/manual.md`)。
- 分流:大(新頁面 `/about`、改根版面 `app/layout.tsx`,所有頁面都會套上)。

## 上游對照

- 技術設計「工作拆分」T-004 的項目:
  - 頂欄(地圖／清單切換、資料更新日期)→ 作法 1～2、5～7、11
  - 手機底部分頁 → 作法 5、8
  - 頁尾(重看開場、OpenStreetMap 標示)→ 作法 4、9、10
  - `/about` → 作法 12
- 技術設計「模組」版面外框的位置:`app/layout.tsx`、`app/_components/shell/`、`app/about/page.tsx` → 照做。開場紀錄的鍵放 `app/_components/intro/`(開場模組,T-010 會在同一檔加讀寫)。
- 技術設計「安全」:OpenStreetMap 標示放頁尾 → 作法 9。外連新分頁加 `rel="noopener noreferrer"`(出處是寫程式規則的「安全」段,技術設計沒寫)。
- 技術設計「狀態」開場:這張只清掉瀏覽器紀錄,`checking → unseen → showing → dismissed` 由 T-010 做。
- 要先試做:這張不負責。
- 架構:頁面區塊放 `app/_components/shell/`(畫面層,可引用 `@/lib/brands`、`@/lib/data`、`@/theme`、`@/components/ui`);日期格式 `formatDate` 放品牌領域 `lib/brands/format.ts`(顯示格式屬品牌領域,`fetchedAt` 之後也用);時區常數放 `lib/brands/constants.ts`;給人看的字放 `theme/default/copy.ts`。
- 畫面:設計圖 `design/mockups/v1-visual.html` 的「地圖」頁頂欄(藍綠漸層、目前頁籤金色亮面、資料更新膠囊、關於)和「手機」頁(52px 頂欄、底部三分頁:地圖用 logo、清單用 `swords`、關於用 `sparkle`)。用到的 token:`--gradient-topbar-from/to`、`bg-tab`、`text-link`、`text-inverted`、`text-on-gold`、`text-secondary`、`bg-surface`、`border-default`、`gloss-gold`、`rounded-pill`、`type-title`、`type-button-sm`、`type-caption`、`type-heading`、`type-body`、`type-body-sm`、`type-chip`、`rounded-control`;元件:`Button`(`ghost`、`sm`)。不新增 token、不新增共用元件。

## 作法

細節(class、文字、改前改後)在實作清單 `/private/tmp/claude-501/s/100294749914/scratchpad/T-004/brief.md`(不進版本;守門 hook 不讓寫進 `.git/`,改放這個工作階段的暫存資料夾)。

1. `lib/brands/constants.ts`｜常數｜新增 `DISPLAY_TIME_ZONE = "Asia/Taipei"`｜新寫,放品牌領域常數檔(同檔 `YUAN_PER_WAN` 的寫法)｜ACT-03、ERR-01
2. `lib/brands/format.ts`｜`formatDate(iso: string): string`｜ISO 時間轉台灣時間 `YYYY-MM-DD`;用 `Intl.DateTimeFormat("en-CA", { timeZone: DISPLAY_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts` 取年月日組成;傳入不是日期的字串丟 `RangeError`(訊息含原字串)｜沿用 `lib/brands/format.ts:5-7` 模組層建一次 `Intl` 物件的寫法｜ACT-03、ERR-01、ERR-02
3. `theme/types.ts`、`theme/default/copy.ts`｜`ThemeCopy.shell`、`ThemeCopy.about`｜新增兩組平的文字(每個值都是字串,`tests/unit/theme.test.ts` UNIT-02 只展開一層);文字原文見實作清單第 3 步｜沿用 `theme/default/copy.ts` 既有分組寫法｜UI-01、UI-04、UI-05
4. `app/_components/intro/introSeen.ts`｜`INTRO_SEEN_KEY`、`clearIntroSeen(): void`｜鍵 `reborn-map:intro-seen`;`localStorage.removeItem` 包 `try/catch`,失敗時不丟錯(瀏覽器擋儲存時當作已清掉)｜新寫,放開場模組(`docs/architecture.md`「瀏覽器設定」前綴 `reborn-map:`)｜ACT-04、ERR-03、ERR-04
5. `app/_components/shell/navItems.ts`｜`ROUTES`、`NavId`、`NAV_ITEMS`、`navIdOf(pathname: string): NavId \| null`｜`ROUTES = { map: "/", list: "/list/", about: "/about/" }`;`NAV_ITEMS` 三筆(id、href、文字取 `theme.copy.shell`、圖示取 `theme.assets`);`navIdOf` 去掉結尾 `/` 後比對,`/` → `map`、`/list` → `list`、`/about` → `about`,其他回 `null`｜新寫,放 `app/_components/shell/`｜STATE-01
6. `app/_components/shell/SiteHeader.tsx`｜`SiteHeader({ dataDate }: { dataDate: string })`(伺服器元件)｜`<header>` 藍綠漸層;左邊 logo(`Icon`,`alt=""`)+ 網站名稱連到 `/`(電腦 `shell.siteName`、手機 `shell.siteNameShort`);中間 `TopNav`;右邊資料更新膠囊、`AboutLink`,這兩個和 `TopNav` 在 768px 以下隱藏;手機高 52px(`h-13`)、電腦 64px(`md:h-16`)｜沿用設計圖 `.top`、`.ptop`;漸層變數 `app/globals.css:104-105`｜UI-01、UI-03、UI-07、UI-08
7. `app/_components/shell/TopNav.tsx`｜`TopNav()`(`"use client"`)｜`<nav aria-label={shell.navLabel}>` 放地圖、清單兩個 `next/link`;目前頁 `aria-current="page"` 加 `gloss-gold text-on-gold`,其他 `bg-tab text-link`,滑過和按下 `bg-surface`;`AboutLink` 同檔匯出,樣式同其他頁籤,在 `/about/` 時標目前頁｜`usePathname` + `navIdOf`(作法 5)｜UI-01、UI-02、UI-08、ACT-01
8. `app/_components/shell/BottomTabs.tsx`｜`BottomTabs()`(`"use client"`)｜`<nav aria-label={shell.tabsLabel}>` 固定在畫面底部,`md:hidden`;三個 `next/link` 各佔三分之一,高 64px(`h-16`),上方圖示 24px、下方文字;目前頁 `aria-current="page"`、文字 `text-link`,其他 `text-secondary`;白底、上框 `border-t-2 border-default`｜`usePathname` + `navIdOf`;圖示用 `Icon`(`components/ui/Icon.tsx`)｜UI-03、UI-06、UI-08、ACT-02、ACT-06
9. `app/_components/shell/SiteFooter.tsx`｜`SiteFooter({ dataDate }: { dataDate: string })`(伺服器元件)｜`<footer>`:手機才顯示的資料更新日期(`md:hidden`)、`ReplayIntroButton`、OpenStreetMap 標示連結(`https://www.openstreetmap.org/copyright`)、GitHub 原始碼連結(`https://github.com/lcijoyce622/engineer-reborn-map`);外連 `target="_blank" rel="noopener noreferrer"`;連結手機至少 44px 高(`min-h-11`);網址放 `navItems.ts` 的 `EXTERNAL_LINKS`｜新寫｜UI-05、UI-06、ACT-05
10. `app/_components/shell/ReplayIntroButton.tsx`｜`ReplayIntroButton()`(`"use client"`)｜`<Button variant="ghost" size="sm">重看開場</Button>`,按下呼叫 `clearIntroSeen()` 後 `window.location.assign(ROUTES.map)`(整頁重新載入,開場元件掛上時會重新讀紀錄)｜沿用 `components/ui/Button.tsx`、作法 4｜ACT-04、ERR-03、ERR-04
11. 【難】`app/layout.tsx`｜`RootLayout`｜打包時 `formatDate(loadBrands().generatedAt)` 算一次日期;`<body>` 改成 `flex min-h-dvh flex-col pb-16 md:pb-0`(手機留出底部分頁的高度),內容依序 `SiteHeader`、`<div className="flex-1">{children}</div>`、`SiteFooter`、`BottomTabs`;既有頁面自己的 `<main>` 不動｜沿用 `app/page.tsx:5` 呼叫 `loadBrands()` 的寫法(打包時讀)｜UI-01～UI-07、REG-01
12. `app/about/page.tsx`｜`AboutPage`、`metadata`｜`<main>` 置中最寬 `max-w-3xl`;`h1` 關於標題,四段 `h2`(網站在做什麼、資料怎麼來、免責聲明、資料來源),資料來源三項(品牌官網、政府公司登記資料連 `https://data.gov.tw/dataset/22197`、OpenStreetMap 連 `https://www.openstreetmap.org/copyright`);`metadata.title` = `about.pageTitle`｜文字全取 `theme.copy.about`;網址取 `EXTERNAL_LINKS`｜UI-04
13. `app/list/page.tsx`｜`ListPage`｜佔位頁:`<main>` 裡 `h1`「清單」、`p`「清單準備中」;T-007 直接換掉這個檔｜沿用 `app/page.tsx` 暫時首頁的寫法(暫時頁文字直接寫在頁面)｜ACT-01、ACT-02
14. `tests/unit/brands-format.test.ts`｜加 ACT-03、ERR-01、ERR-02｜照測試項目｜沿用同檔寫法｜ACT-03、ERR-01、ERR-02
15. `tests/unit/shell-nav.test.ts`｜STATE-01｜照測試項目｜新寫(用相對路徑引用 `app/_components/shell/navItems.ts`)｜STATE-01
16. `tests/e2e/shell.spec.ts`｜UI-01～UI-08、ACT-01、ACT-02、ACT-04～ACT-06、ERR-03、ERR-04｜照測試項目｜沿用 `tests/e2e/design.spec.ts` 的 `MOBILE`、對比計算寫法｜同左
17. 文件｜`app/README.md`、新增 `app/_components/shell/README.md`、`app/_components/intro/README.md`;`lib/brands/README.md`、`theme/README.md`、`tests/README.md`;`docs/tech-v1.md` 共用接口加 `formatDate`｜照 `coding-rules.md`「資料夾的 README」｜—
18. `AGENTS.md`｜`next dev` 自動產生的檔,原樣存進版本(使用者決定 2026-12-10)｜從主資料夾複製,不改內容｜—
20. `app/_components/links.ts`｜`ROUTES`、`EXTERNAL_LINKS`、`TEXT_LINK_CLASS`｜網址從 `navItems.ts` 搬出來,外框和關於頁都從這裡拿;文字連結樣式 `text-link underline underline-offset-4` 頁尾和關於頁共用(頁尾另加 `inline-flex min-h-11 items-center sm:min-h-8`)(改動審查後,使用者決定 2026-12-10)｜新寫,放 `app/_components/`｜UI-04、UI-05
21. `tests/e2e/a11y.ts`｜`MOBILE`、`MIN_TOUCH_PX`、`MIN_FOCUS_OUTLINE_PX`、`AA_NORMAL`、`AA_LARGE`、`contrastRatio`｜`shell.spec.ts`、`design.spec.ts` 的對比計算和門檻改用這一份;`design.spec.ts` UI-05 改成在瀏覽器讀顏色、在測試裡算對比(判斷不變)(使用者決定 2026-12-10)｜新寫,放 `tests/e2e/`｜UI-08、REG-01
22. `docs/architecture.md`｜分層表「畫面」、新東西放哪「瀏覽器設定」,加一列「站內網址、外部連結」｜根版面可讀資料入口;開場紀錄集中在 `introSeen.ts`;網址放 `app/_components/links.ts`(使用者決定 2026-12-10)｜—｜—
19. `app/design/page.tsx`｜`DesignPage`｜拿掉範例頁自己的 `<header>`(漸層頂欄);`<h1 className="type-heading">設計規範</h1>` 移到 `<main>` 第一個;沒用到的 `Icon`、`theme` import 一起拿掉｜沿用原本 `h1` 文字｜REG-01、REG-03

## 範圍對照

- 作法 1～2、11 → AC-3;作法 5～7、11 → AC-1;作法 5、8 → AC-2;作法 3、12 → AC-4;作法 4、10 → AC-5;作法 7～10(全部用 `<a>`、`<button>`)→ AC-6;作法 9 → 需求 3;作法 13 → AC-1、AC-2 能點到清單。
- 會不會改到需求以外的行為:會。所有既有頁面(`/`、`/design/`、`/spike-map/`)都會多出頂欄、頁尾、手機底部分頁,這是外框本來的目的,避不開。`/design/` 原本自己有一條藍綠頂欄,套上外框會疊兩條,這張拿掉範例頁自己的那條、標題「設計規範」移到內容第一行(作法 19,使用者決定 2026-12-10);其他既有頁面內容不動。`/design/` 的手機 44px 檢查會連頁尾按鈕一起量(頁尾按鈕用 `Button` `sm`,手機本來就 44px)。

## 影響範圍

- 工具查到的:專案沒設 `impact.tool`,改用搜尋:`app/layout.tsx` 包住全部頁面(`app/page.tsx`、`app/design/page.tsx`、`app/spike-map/page.tsx`);`lib/brands/format.ts` 被 `tests/unit/brands-format.test.ts` 引用;`theme/types.ts` 的 `ThemeCopy` 被 `theme/default/copy.ts`、`tests/unit/theme.test.ts` 引用。
- 人工補的:`tests/e2e/design.spec.ts` UI-03(手機寬 375 不破版、所有 `button` 至少 44px)、UI-04(768、1280 不破版)、REG-02(首頁底色和字)會量到外框;`tests/e2e/smoke.spec.ts` UI-01(首頁標題、「轉生準備中」)、UI-03(試做地圖沒有主控台錯誤)。潛規則表:e2e 前確認 3100 埠沒有舊伺服器;本機看範例資料設 `BRANDS_FILE`;class 名稱要完整寫出(不拼字串)。

## 作法選擇

- 選了:版面外框放根版面,打包時讀一次資料日期往下傳;目前頁由瀏覽器端元件讀網址判斷。清單頁先放佔位頁;「重看開場」清掉紀錄後整頁重新載入地圖頁;手機的資料更新日期放頁尾(使用者決定 2026-12-10)。
- 沒選:清單連結先連到不存在的頁(點了會看到找不到頁面,AC-2 驗不到清單);「重看開場」只清紀錄、留在原頁跳提示(要自己再點回地圖才看到開場);手機不顯示資料日期(手機使用者看不到資料多新)。
- 768px:「768px 以下用手機版」照專案的斷點 `md`(768px 起是電腦版),所以 767px 以下是手機版、768px 是電腦版。

## 階段紀錄

- S1 開工:從 `dev`(76bcbbb)切 `feat/T-004-shell`;單的大小原本未定,S2 判為大 → 陪跑。
- S2 釐清:大(新頁面、改根版面);使用者決定:清單放佔位頁、重看開場回地圖、手機日期放頁尾、`AGENTS.md` 一起存。
- S3 plan:外框 = 頂欄 + 底部分頁 + 頁尾 + 關於頁 + 清單佔位頁;測試分介面、狀態、行為、異常四類加迴歸。plan 審查 3 個 🔴(測試寫法、行號)、3 個 🟡,使用者決定全部照改,並順便拿掉範例頁自己的頂欄。
- S4 實作:sonnet 做作法 1～10、12～19,主對話做第 11 步(根版面);停下來問 0 次、自己決定 0 次、升級 0 次。單元 4 條、e2e 15 條有先失敗佐證。
- S5 快速檢查:`npm run check` 過;e2e 37 條連跑 3 遍全過(UI-08 滑過改成等底色換掉再量,判斷不變)。3100 埠被另一個專案的伺服器佔用,e2e 改用暫時設定開在 3101。
- S6 審查後修改完成:`npm run check` 過(單元 34 條、0 漏洞);e2e 打包版 37 條全過(暫時設定開在 3101,3100 被另一個專案佔用)。
- S5 完整驗證:測試項目全勾附佐證;UI-03 做弄壞驗證;驗證版本 tree:8b0d3087。驗收把關第 1 次全部 ✅;合回前打包全套 37 條全過。
- S7 送出:commit `d903c37`、`f1c4f61`;PR #5 到 dev。
- S8 回饋:任務紀錄、審查結算、一筆大方向已記;`docs/pitfalls.md` 補三條(使用者同意)。

## 修改檔案

正式改動:

- [修改] `lib/brands/constants.ts` — `DISPLAY_TIME_ZONE`
- [修改] `lib/brands/format.ts` — `formatDate`
- [修改] `theme/types.ts` — `ThemeCopy.shell`、`ThemeCopy.about`
- [修改] `theme/default/copy.ts` — 外框和關於頁文字
- [新增] `app/_components/intro/introSeen.ts` — 開場紀錄的鍵和清掉
- [新增] `app/_components/shell/navItems.ts` — 網址、分頁清單、外連網址、`navIdOf`
- [新增] `app/_components/shell/SiteHeader.tsx` — 頂欄
- [新增] `app/_components/shell/TopNav.tsx` — 電腦版頁籤和關於連結
- [新增] `app/_components/shell/BottomTabs.tsx` — 手機底部分頁
- [新增] `app/_components/shell/SiteFooter.tsx` — 頁尾
- [新增] `app/_components/shell/ReplayIntroButton.tsx` — 重看開場按鈕
- [修改] `app/layout.tsx` — 套上外框、讀資料日期
- [新增] `app/about/page.tsx` — 關於與免責聲明頁
- [新增] `app/list/page.tsx` — 清單佔位頁
- [新增] `AGENTS.md` — `next dev` 產生的說明檔
- [新增] `app/_components/links.ts` — 站內網址、外部連結、文字連結樣式
- [修改] `docs/architecture.md` — 開場紀錄、根版面、網址常數的位置
- [修改] `app/design/page.tsx` — 拿掉範例頁自己的頂欄,標題移進內容

測試、文件、展示:

- [修改] `tests/unit/brands-format.test.ts` — `formatDate`
- [新增] `tests/unit/shell-nav.test.ts` — `navIdOf`
- [新增] `tests/e2e/shell.spec.ts` — 外框 e2e
- [新增] `tests/e2e/a11y.ts` — e2e 共用的無障礙門檻和對比計算
- [修改] `tests/e2e/design.spec.ts` — 改用 `a11y.ts`
- [修改] `docs/pitfalls.md` — 潛規則補三條(S8 寫回)
- [修改] `tests/README.md`、`app/README.md`、`lib/brands/README.md`、`theme/README.md` — 檔案說明
- [新增] `app/_components/shell/README.md`、`app/_components/intro/README.md`
- [修改] `docs/tech-v1.md` — 共用接口加 `formatDate`
- [修改] `tickets/T-004.md`、`plan/T-004-plan.md`、[新增] `plan/T-004-review.md` — 單、plan、審查紀錄

## 測試項目

範例資料 `data/fixtures/brands.sample.json` 的 `generatedAt` 是 `2026-12-10T02:00:00Z`,e2e 打包後頁面應顯示 `2026-12-10`。電腦尺寸 1280×800,手機尺寸 375×812。e2e 都不用登入。

### 介面(UI)

- [x] **UI-01** PC 頂欄看得到切換、日期、關於(AC-1、AC-3)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:找不到頂欄「地圖」連結(layout 未接外框)
  - 前置:電腦尺寸,打開 `/`
  - 預期:頂欄(`banner`)裡有連結「地圖」「清單」、文字「資料更新:2026-12-10」、連結「關於／免責聲明」;底部分頁看不到
  - 判斷:四個元素 `toBeVisible()`;日期用 `toHaveText("資料更新:2026-12-10")` 完全相等;`getByRole("navigation", { name: "手機分頁" })` `toBeHidden()`
  - 佐證:e2e 輸出
- [x] **UI-02** PC 目前那頁有標示(AC-1)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:`toHaveAttribute` 找不到元素
  - 前置:電腦尺寸,依序打開 `/`、`/list/`、`/about/`
  - 預期:`/` 時「地圖」標目前頁;`/list/` 時「清單」;`/about/` 時「關於／免責聲明」;同時其他兩個沒標
  - 判斷:目前那個 `aria-current="page"`,其他兩個沒有 `aria-current` 屬性;目前那個的計算後 `background-image` 含 `linear-gradient`,其他的 `background-image` 是 `none`
  - 佐證:e2e 輸出
- [x] **UI-03** M 手機頂欄只剩網站名稱、底部三分頁(AC-2)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:找不到頂欄「轉生地圖」;弄壞驗證:把頁籤共用樣式改回含 `inline-flex`,UI-03 報「關於／免責聲明 toBeHidden failed」,已還原
  - 前置:手機尺寸,打開 `/`
  - 預期:頂欄看得到「轉生地圖」,看不到頁籤、日期、關於;底部有「地圖」「清單」「關於」三個連結;「地圖」標目前頁;分頁貼齊畫面底部
  - 判斷:`getByRole("navigation", { name: "頁面切換" })` `toBeHidden()`;頂欄的日期、頂欄的「關於／免責聲明」連結 `toBeHidden()`;底部分頁三個連結 `toBeVisible()` 且文字依序是 `["地圖","清單","關於"]`;「地圖」`aria-current="page"`;底部分頁 `boundingBox()` 的 `y + height` 等於 812
  - 佐證:e2e 輸出
- [x] **UI-04** 關於頁有免責聲明全文和資料來源(AC-4)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:沒有失敗(關於頁本身先寫好,不靠外框),判斷照 plan 未放寬
  - 前置:電腦尺寸,打開 `/about/`
  - 預期:`h1`「關於這個網站」;看得到「僅整理公開資訊,不構成投資建議,實際條件以品牌公布為準。」;`h2`「資料來源」底下三項;頁面標題「關於與免責聲明｜軟體工程師失業轉生地圖」
  - 判斷:免責聲明用 `getByText(全文, { exact: true })` `toBeVisible()`;四個 `h2` 文字依序等於 `["這個網站在做什麼","資料怎麼來","免責聲明","資料來源"]`;資料來源區塊內連結 `href` 有 `https://data.gov.tw/dataset/22197`、`https://www.openstreetmap.org/copyright`;`toHaveTitle` 完全相等
  - 佐證:e2e 輸出
- [x] **UI-05** 頁尾內容和外連(需求 3、手機日期決定)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:找不到頁尾「重看開場」按鈕
  - 前置:分別用手機、電腦尺寸打開 `/`
  - 預期:頁尾有「重看開場」按鈕、「© OpenStreetMap 貢獻者」連結、「GitHub 原始碼」連結;手機頁尾看得到「資料更新:2026-12-10」,電腦頁尾看不到(在頂欄)
  - 判斷:OSM 連結 `href` = `https://www.openstreetmap.org/copyright`、GitHub 連結 `href` = `https://github.com/lcijoyce622/engineer-reborn-map`,兩者 `target="_blank"`、`rel` 用空白切開後含 `noopener` 和 `noreferrer`;頁尾日期手機 `toBeVisible()`、電腦 `toBeHidden()`
  - 佐證:e2e 輸出
- [x] **UI-06** M 不破版、44px、內容不被分頁擋住(規格:顯示)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:找不到頁尾元素
  - 前置:手機尺寸,依序打開 `/`、`/list/`、`/about/`
  - 預期:沒有左右捲動;頁尾的按鈕和連結、底部分頁連結都至少 44px 高;捲到底時頁尾最後一個連結在底部分頁上方
  - 判斷:`document.documentElement.scrollWidth - window.innerWidth` ≤ 0;每個元素 `getBoundingClientRect().height` ≥ 44(關於頁內文段落裡的行內連結不量:它們是句子的一部分,不是獨立的按鈕);捲到底後頁尾最後一個連結的 `bottom` ≤ 底部分頁的 `top`
  - 佐證:e2e 輸出
- [x] **UI-07** 768px 斷點(規格:顯示)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:找不到手機分頁
  - 前置:打開 `/`,寬 767、高 1024 一次,寬 768、高 1024 一次
  - 預期:767 是手機版(底部分頁出現、頁籤不見);768 是電腦版(頁籤出現、底部分頁不見);兩種都沒有左右捲動
  - 判斷:`getByRole("navigation", { name: "手機分頁" })`、`getByRole("navigation", { name: "頁面切換" })` 的 `toBeVisible()`／`toBeHidden()`;`scrollWidth - innerWidth` ≤ 0
  - 佐證:e2e 輸出
- [x] **UI-08** 頁籤、分頁的字夠清楚(一般、滑過、焦點)(AC-1、AC-2)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:找不到頁籤逾時
  - 前置:電腦尺寸打開 `/list/`(「地圖」是沒選的頁籤);手機尺寸打開 `/`
  - 預期:沒選的頁籤、資料更新膠囊、關於連結的字和底色對比 ≥ 4.5;滑過沒選的頁籤時底色改變且對比 ≥ 4.5;Tab 到頁籤時焦點框至少 2px;手機分頁(沒選、目前)的字和白底對比 ≥ 4.5;目前頁籤(金色亮面)的字是 `text-on-gold`(計算後顏色 `rgb(90, 50, 0)`)
  - 判斷:用 `design.spec.ts` 同一套對比計算,讀計算後 `color` 和 `background-color`;滑過用 `hover()` 後重讀;焦點量 `outline-width` ≥ 2px 且 `outline-style` 不是 `none`;「按下」的樣式和滑過相同,不另量
  - 佐證:e2e 輸出
- [x] **UI-09** 跟設計圖並排截圖 — 手動 — ✅ 通過;佐證:手動:設計稿／改前／改後對照圖 scratchpad `T-004/compare-desktop.png`、`compare-mobile.png`(手機頂欄只剩網站名稱、底部三分頁,跟設計圖一致)
  - 前置:`npm run build` 後開打包版;設計圖 `design/mockups/v1-visual.html` 的「地圖」「手機」頁
  - 預期:頂欄、頁籤、日期膠囊、關於的位置和配色跟設計圖一致;手機頂欄和底部三分頁一致
  - 判斷:三張並排(設計圖／改前／改後),電腦、手機各一組;細部陰影、像素級間距不逐一對
  - 佐證:截圖

### 狀態(STATE)

- [x] **STATE-01** 網址對到哪個分頁(AC-1、AC-2)— 自動(單元) — ✅ 通過;佐證:`npx vitest run` 全過,輸出存 scratchpad `T-004/unit.txt`;先失敗:Cannot find module navItems
  - 前置:無
  - 預期:`navIdOf("/")` → `"map"`;`"/list"`、`"/list/"` → `"list"`;`"/about"`、`"/about/"` → `"about"`;`"/design/"`、`"/brands/pearl-lab/"`、`"/listing/"` → `null`
  - 判斷:`toBe` 完全相等
  - 佐證:vitest 輸出

### 行為(ACT)

- [x] **ACT-01** PC 點頂欄切換頁面(AC-1)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:點擊逾時
  - 前置:電腦尺寸,打開 `/`
  - 資料:無
  - 步驟:1. 點「清單」 2. 點「關於／免責聲明」 3. 點「地圖」
  - 預期:1. 網址路徑 `/list/`,看到 `h1`「清單」,「清單」標目前頁 2. 路徑 `/about/` 3. 路徑 `/`
  - 判斷:`new URL(page.url()).pathname` 完全相等;`aria-current="page"`
  - 佐證:e2e 輸出
- [x] **ACT-02** M 點底部分頁切換頁面(AC-2)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:點擊逾時
  - 前置:手機尺寸,打開 `/`
  - 資料:無
  - 步驟:1. 點分頁「清單」 2. 點「關於」 3. 點「地圖」
  - 預期:路徑依序 `/list/`、`/about/`、`/`;每次被點的那個分頁 `aria-current="page"`,其他兩個沒有
  - 判斷:路徑完全相等;三個分頁的 `aria-current` 逐一比對
  - 佐證:e2e 輸出
- [x] **ACT-03** 資料更新日期用台灣時間(AC-3)— 自動(單元) — ✅ 通過;佐證:`npx vitest run` 全過,輸出存 scratchpad `T-004/unit.txt`;先失敗:formatDate is not a function
  - 前置:無
  - 資料:`"2026-12-08T03:00:00Z"`、`"2026-12-08T11:00:00+08:00"`
  - 步驟:1. 呼叫 `formatDate`
  - 預期:兩個都回 `"2026-12-08"`
  - 判斷:`toBe` 完全相等
  - 佐證:vitest 輸出
- [x] **ACT-04** 重看開場清掉紀錄並回地圖(AC-5)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:點擊逾時
  - 前置:電腦尺寸,打開 `/about/`,用 `localStorage.setItem("reborn-map:intro-seen", "1")` 造出「看過」
  - 資料:無
  - 步驟:1. 點頁尾「重看開場」
  - 預期:1. 回到地圖頁(路徑 `/`) 2. `localStorage.getItem("reborn-map:intro-seen")` 是 `null`
  - 判斷:等到路徑 `/` 後讀 localStorage,`toBeNull()`
  - 佐證:e2e 輸出
- [x] **ACT-05** PC 只用鍵盤操作頂欄和頁尾(AC-6)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:焦點名稱清單沒有外框連結
  - 前置:電腦尺寸,打開 `/`,焦點在頁面最前面
  - 資料:無
  - 步驟:1. 連按 Tab 最多 30 次,記下每次焦點元素的無障礙名稱 2. 重新打開 `/`,Tab 到「清單」按 Enter 3. 打開 `/about/` 並造出「看過」,Tab 到「重看開場」按 Enter
  - 預期:1. 依序經過網站名稱連結、「地圖」「清單」「關於／免責聲明」「重看開場」「© OpenStreetMap 貢獻者」「GitHub 原始碼」,每個焦點框至少 2px 2. 路徑變 `/list/` 3. 路徑變 `/`、紀錄被清掉
  - 判斷:名稱清單裡上述七個依序出現(之間可以夾頁面內容的元素);每個 `outline-width` ≥ 2px;路徑完全相等
  - 佐證:e2e 輸出
- [x] **ACT-06** M 只用鍵盤操作底部分頁(AC-6)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:焦點名稱清單沒有分頁連結
  - 前置:手機尺寸,打開 `/`
  - 資料:無
  - 步驟:1. 連按 Tab 最多 30 次直到焦點在分頁「關於」 2. 按 Enter
  - 預期:1. 途中經過分頁「地圖」「清單」 2. 路徑變 `/about/`
  - 判斷:名稱清單含「地圖」「清單」「關於」(分頁那三個);路徑完全相等
  - 佐證:e2e 輸出

### 異常與邊界(ERR)

- [x] **ERR-01** 台灣時間跨日的邊界(規格:顯示「日期用台灣時間」)— 自動(單元) — ✅ 通過;佐證:`npx vitest run` 全過,輸出存 scratchpad `T-004/unit.txt`;先失敗:formatDate is not a function
  - 前置:無
  - 資料:`"2026-12-08T15:59:59Z"`、`"2026-12-08T16:00:00Z"`、`"2026-12-31T16:00:00Z"`
  - 步驟:1. 呼叫 `formatDate`
  - 預期:`"2026-12-08"`、`"2026-12-09"`、`"2027-01-01"`
  - 判斷:`toBe` 完全相等
  - 佐證:vitest 輸出
- [x] **ERR-02** 不是日期的字串(規格:顯示)— 自動(單元) — ✅ 通過;佐證:`npx vitest run` 全過,輸出存 scratchpad `T-004/unit.txt`;先失敗:收到 formatDate is not a function,不是 RangeError
  - 前置:無
  - 資料:`"not-a-date"`、`""`
  - 步驟:1. 呼叫 `formatDate`
  - 預期:丟 `RangeError`,訊息含傳入的字串(打包時會失敗,不會顯示錯的日期)
  - 判斷:`toThrow(RangeError)`,且 `"not-a-date"` 那次訊息 `toContain("not-a-date")`
  - 佐證:vitest 輸出
- [x] **ERR-03** 瀏覽器擋住儲存時按重看開場(AC-5)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:點擊逾時
  - 前置:電腦尺寸;`page.addInitScript` 把 `Storage.prototype.removeItem` 換成丟 `DOMException("blocked", "SecurityError")`;打開 `/about/`
  - 資料:無
  - 步驟:1. 點「重看開場」
  - 預期:照樣回到 `/`,頁面沒有未處理的錯誤
  - 判斷:路徑完全相等;`page.on("pageerror")` 收集到的錯誤數 0
  - 佐證:e2e 輸出
- [x] **ERR-04** 本來就沒有看過紀錄時按重看開場(AC-5)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:點擊逾時
  - 前置:電腦尺寸,打開 `/about/`,先 `localStorage.clear()`
  - 資料:無
  - 步驟:1. 點「重看開場」
  - 預期:回到 `/`,紀錄仍是 `null`,沒有未處理的錯誤
  - 判斷:路徑完全相等;`getItem` `toBeNull()`;`pageerror` 0 筆
  - 佐證:e2e 輸出

### 迴歸(REG)

- [x] **REG-01** 既有頁面套上外框後照常(影響範圍)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`(含 design.spec.ts、smoke.spec.ts)
  - 前置:`npm run test:e2e`(打包版)
  - 預期:`tests/e2e/design.spec.ts`、`tests/e2e/smoke.spec.ts` 全部通過(含 `/design/` 手機 44px、768／1280 不破版、首頁「轉生準備中」、試做地圖沒有主控台錯誤)
  - 判斷:Playwright 回報這兩支 0 失敗
  - 佐證:e2e 輸出
- [x] **REG-03** 範例頁只剩一條頂欄(作法 19)— 自動 — ✅ 通過;佐證:`npm run test:e2e`(打包版、範例資料)37 條全過,輸出存 scratchpad `T-004/e2e.txt`;先失敗:banner 數量不是 1
  - 前置:電腦尺寸,打開 `/design/`
  - 預期:頁面上只有一個頂欄地標;`h1`「設計規範」在主要內容裡
  - 判斷:`getByRole("banner")` `toHaveCount(1)`;`getByRole("main").getByRole("heading", { level: 1, name: "設計規範", exact: true })` `toBeVisible()`
  - 佐證:e2e 輸出
- [x] **REG-02** 主題文案完整(影響範圍)— 自動(單元) — ✅ 通過;佐證:`npx vitest run` 全過,輸出存 scratchpad `T-004/unit.txt`(theme UNIT-02)
  - 前置:`npm run test:unit`
  - 預期:`tests/unit/theme.test.ts` UNIT-02 通過(新增的 `shell`、`about` 每個值都是非空字串)
  - 判斷:vitest 0 失敗
  - 佐證:vitest 輸出

### 防呆對照

- 權限(所有人都能看):沒有登入,頁面全是靜態 → UI-01、UI-04
- 顯示(768px 以下手機版):`md` 斷點 → UI-03、UI-07
- 顯示(台灣時間 YYYY-MM-DD):`formatDate` 固定 `Asia/Taipei` → ACT-03、ERR-01、ERR-02
- 體驗(鍵盤):全部用 `<a>`、`<button>` → ACT-05、ACT-06
- 瀏覽器擋儲存:`clearIntroSeen` 包 `try/catch` → ERR-03

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:8b0d3087ba53453c3c60240e0da0943f077c0835。

## 驗收把關

派 `acceptance-reviewer`(依據:過程中出現過 🔴、審查後改過 plan)。把關版本:tree:8b0d3087ba53453c3c60240e0da0943f077c0835;第 1 次把關。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 | 不適用 | ✅ 達成 | UI-01、UI-02、UI-08、STATE-01、ACT-01 | `app/_components/shell/SiteHeader.tsx`、`app/_components/shell/TopNav.tsx`、`app/_components/shell/navItems.ts`、`app/layout.tsx` | 測試確認電腦版頂欄有地圖、清單、日期、關於。目前那頁有「目前頁」標記和金色底,另外兩個沒有。三個頁面都測過(`tests/e2e/shell.spec.ts:62`、`:75`、`:243`) |
| AC-2 | 不適用 | ✅ 達成 | UI-03、UI-08、STATE-01、ACT-02 | `app/_components/shell/BottomTabs.tsx` | 手機尺寸 375×812:頂欄只剩網站名稱,底部依序是地圖、清單、關於,而且貼齊畫面底。三個分頁逐一點過,每次比對網址和「目前頁」標記(`tests/e2e/shell.spec.ts:99`、`:262`)。手機截圖也看得到 |
| AC-3 | 不適用 | ✅ 達成 | UI-01、ACT-03 | `lib/brands/format.ts`、`lib/brands/constants.ts`、`app/layout.tsx:17` | 單元測試直接拿單上的例子:輸入 `2026-12-08T03:00:00Z`,回 `2026-12-08`(`tests/unit/brands-format.test.ts:37`)。e2e 用範例資料,完整比對頂欄文字是「資料更新:2026-12-10」。日期確實是從資料檔的產生時間算出來的(`app/layout.tsx:17`) |
| AC-4 | 不適用 | ✅ 達成 | UI-04 | `app/about/page.tsx`、`theme/default/copy.ts` | 免責聲明全文完全相符;四個小標題依序是「這個網站在做什麼、資料怎麼來、免責聲明、資料來源」;資料來源區有政府開放資料和 OpenStreetMap 兩個連結(`tests/e2e/shell.spec.ts:118`)。截圖裡看得到 |
| AC-5 | 不適用 | ✅ 達成 | ACT-04、ERR-03、ERR-04 | `app/_components/shell/ReplayIntroButton.tsx`、`app/_components/intro/introSeen.ts` | 先在瀏覽器存一筆「看過開場」,點「重看開場」後回到地圖頁,那筆紀錄變成空的。瀏覽器擋住儲存、或本來就沒有紀錄時,一樣回到地圖頁,也沒有錯誤(`tests/e2e/shell.spec.ts:283`、`:334`、`:350`)。開場本身照單交給 T-010 |
| AC-6 | 不適用 | ✅ 達成 | ACT-05、ACT-06 | 同 AC-1、AC-2,另有 `app/_components/shell/SiteFooter.tsx` | 電腦版只用 Tab 鍵,依序走過頂欄和頁尾的 7 個連結和按鈕,每個都有至少 2px 的焦點框。在「清單」按 Enter 會換頁;在「重看開場」按 Enter 會清掉紀錄並回到地圖頁。手機版用 Tab 鍵會經過三個分頁,在「關於」按 Enter 會換頁(`tests/e2e/shell.spec.ts:292`、`:322`) |

- 多做的:沒有逐條查(大改動已經做過需求盲審)。腳本沒有找到 plan 沒列的改動。
- 超出範圍:沒有(比對腳本的結果)
- 寫死:大改動不在這裡查
- 影響範圍少列:大改動不在這裡查
- 兩段判定不一樣:不適用
- 把關附註:弄壞驗證還原後 `TopNav.tsx` 修改時間晚於 e2e 佐證;還原後驗證版本雜湊不變,且合回前全套 `npm run test:e2e` 重跑 37 條全過(scratchpad `T-004/e2e-final.txt`)。

## 審查結果

- plan 審查:修正後可做;🔴 三項(取名稱用 `innerText`、找元素加 `exact`、行號)全部照改;範例頁兩條頂欄 → 使用者決定這張拿掉。
- 改動審查:三份都沒有 🔴;截圖發現手機頂欄還看得到「關於」(已修、UI-03 補判斷)。使用者決定:改架構文件、外連共用樣式、抽測試共用檔、網址搬到固定位置。架構審有派(新增程式檔)。
- 完整紀錄:`plan/T-004-review.md`

## 備註

- 開場的讀取和寫入「看過」由 T-010 加在 `app/_components/intro/introSeen.ts`,鍵名沿用 `INTRO_SEEN_KEY`。
- 地圖頁(T-008)如果要整頁地圖,頁尾的位置由 T-008 再調。
