---
ticket: T-002
status: done
size: 大
mode: 陪跑
branch: feat/T-002-design-system
verified: tree:ac74d2c75a1432da670032ed57a2fb49d554fb47
updated: 2026-12-10
---

# T-002 plan:設計規範(電玩風)

對應的單:[T-002](../tickets/T-002.md)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。實作細節(色碼、元件 props、測試資料)在實作清單 `/private/tmp/claude-501/s/017022233245/scratchpad/task/T-002/brief.md`(不進版本)。

## 契約(工程面)

- 完成條件:單上的驗收條件全部通過,加上 `npm run check`(型別、lint、單元測試、套件漏洞)和 `npm run test:e2e` 全過;`npm run build` 靜態輸出成功,打包結果裡 `/design/` 打得開。
- 不做(工程面):
  - 不動 `lib/brands/`、`lib/data/`、`data/`(T-003 範圍)。`IndustryId`、`MoneyTier` 先在 `theme/types.ts` 照 `docs/tech-v1.md`「共用接口」寫一份,合併時改成引用 `lib/brands/constants.ts`(見備註)。
  - 不動 `app/spike-map/`、不改 `app/page.tsx` 的內容(只會因為全域樣式檔而換字型和底色)。
  - 不做頂欄、底部分頁、頁尾(T-004)、篩選邏輯(T-007)、地圖點的 Leaflet 寫法(T-008)、開場的「看過沒」紀錄(T-010)。這張只做元件和範例。
  - 不做進度條元件(設計圖畫出來,元件由 T-007 做)。
  - 不加中文網路字型(中文字型檔太大);用系統字型。
  - 不把切圖工具放進專案;切圖步驟寫在 `theme/README.md`。
- 分流:大(碰到共用元件、全域樣式、新套件、新頁面 `/design`)。

## 上游對照

- 技術設計「工作拆分」T-002 列:
  - design token → 作法 3、4
  - 共用元件 → 作法 7～13
  - 設計範例頁 → 作法 14
  - `theme/` 結構 → 作法 5、6
  - 素材生成(單改成 Gemini)→ 作法 16
- 要先試做:這張單沒有負責的試做項目。
- 架構:
  - 元件放 `components/ui/`,只收 props,不引用 `lib/`、`app/`、`theme/`(既有 lint 擋)。
  - 文案和圖片對照表放 `theme/default/`,對外只從 `theme/index.ts` 出(作法 6 加 lint 擋)。
  - 範例頁放 `app/design/`,互動的部分放 `app/design/_components/`。
- 畫面:線框圖 `design/mockups/v1.html` 全部頁面;選定方向的小樣 `design/mockups/T-002-directions.html`(B3),參考圖 `design/references/T-002-gemini-B1.jpg`。沒有既有元件和 token,全部新建;token 和元件清單見作法 4、7～13。

## 作法

1. `package.json`、`package-lock.json`｜devDependencies｜加 `tailwindcss` 4.3.5、`@tailwindcss/postcss` 4.3.5(鎖確切版本,跟既有套件一樣不加 `^`)｜新寫｜REG-01
2. `postcss.config.mjs`｜PostCSS 設定｜只掛 `@tailwindcss/postcss` 外掛｜新寫,放根目錄｜REG-01
3. `app/globals.css`｜全域樣式【難】｜照 `tailwind-v4.md` 的順序寫:關掉內建色票、原始色、用途色、職業色、資金門檻色、字體、文字樣式、圓角、陰影、動態變數、「減少動態」、焦點框、文字選取色;值照實作清單第 3 段｜新寫,放 `app/`｜UI-01、UI-05、ERR-02
4. `app/layout.tsx`｜`RootLayout`｜引入 `./globals.css`;`<body>` 加 `bg-page text-primary font-sans`｜沿用 `app/layout.tsx:11`｜REG-02
5. `theme/types.ts`、`theme/default/copy.ts`、`theme/default/assets.ts`｜主題型別、文案、圖片對照表｜`IndustryId`、`MoneyTier` 兩個型別照技術設計;`ThemeCopy` 收開場、載入中輪播、空結果、地圖錯誤、404、斷線文案(原文照 `docs/humor.md`、`docs/product.md`);`ThemeAssets` 收 10 個職業(圖示路徑、職業色變數名、職業名)、5 級門檻(圖示路徑、門檻色變數名)、8 個裝飾、開場角色、logo｜新寫,放 `theme/`｜UNIT-01、UNIT-02
6. `theme/index.ts`、`eslint.config.mjs`｜主題入口、引用邊界｜`theme/index.ts` 匯出 `theme`(目前就是 default)和型別;lint 的 A 組拆成兩組、檔案不重疊:`app/**` 多擋 `@/theme/default*`(只能 `@/theme`),`theme/**` 維持原規則｜沿用 `eslint.config.mjs:21` 的 `boundary()`｜ACT-06
7. `components/ui/Button.tsx`｜`Button`、`buttonClass()`｜四種外觀 `primary`(青綠亮面)、`gold`(金黃亮面)、`secondary`(白底粗框)、`ghost`(純文字);三種大小 `sm`、`md`、`lg`;手機寬度一律至少 44px 高;支援 `disabled`、`aria-pressed`(選取)、`data-preview`(範例頁強制顯示 hover／active／focus)｜新寫,放 `components/ui/`｜UI-02、UI-03、ACT-01、STATE-01
8. `components/ui/Tag.tsx`｜`Tag`｜兩種外觀 `solid`(職業色實心亮面)、`soft`(白底加彩色外框);props `accent`(CSS 顏色值)、`icon`(ReactNode);不可互動,只有一般狀態｜新寫｜UI-02
9. `components/ui/FilterChip.tsx`｜`FilterChip`｜真的 `<button aria-pressed>`;沒選是白底彩框,選了是實心亮面加右上角星星;props `pressed`、`onPressedChange`、`accent`、`icon`、`disabled`｜新寫｜UI-02、ACT-05、STATE-02
10. `components/ui/Card.tsx`｜`Card`｜白底粉框圓角卡;`ribbon`(緞帶文字,可不給);`interactive` 時改成 `<button>` 並有 hover／按下／選取(`selected`)／停用狀態｜新寫｜UI-02、STATE-03
11. `components/ui/SidePanel.tsx`、`components/ui/BottomSheet.tsx`【難】｜側邊面板、手機底部拉起面板｜`role="dialog"`;打開時焦點移到標題、Esc 關閉、關閉後焦點回到打開它的按鈕;底部面板有「收起／展開」兩段(`peek`、`full`),用把手按鈕切換,鍵盤可操作｜共用一個 `useDialogFocus` hook(放 `components/ui/useDialogFocus.ts`)｜ACT-02、ACT-03、ERR-02
12. `components/ui/SystemDialog.tsx`【難】｜系統提示框｜置中、後面半透明遮罩;深藍底、青綠斜面外框、金線、四角星星徽章、軟布條緞帶(SVG);`aria-modal`、焦點移到第一個按鈕、Tab 在框內循環、Esc 呼叫 `onClose`｜沿用小樣 `design/mockups/T-002-directions.html` 的緞帶 SVG,用 `useDialogFocus`｜ACT-04
13. `components/ui/Icon.tsx`｜`Icon`｜`<img>` 加 `alt`、`width`、`height`(沒給高度等於寬度);載不到(`onError`,或掛載時已經失敗)改顯示 `fallbackText` 文字,不留破圖｜新寫｜ERR-01
13b. `scripts/serve-static.mjs`｜副檔名對照表｜加 `".webp": "image/webp"`,e2e 才拿得到正確的圖片類型｜沿用 `scripts/serve-static.mjs:9`｜UI-06
14. `app/design/page.tsx`、`app/design/_components/*`【難】｜設計範例頁 `/design`｜區塊:顏色(原始色、用途色、職業色、門檻色,每格標 token 名)、字(六組文字樣式)、間距、圓角、陰影、動態(快中慢三個可重播的樣本)、對比檢查表、圖示(每個圖示 24／30／48 三種大小)、元件(每個元件一般、滑過、按下、停用、選取、焦點並排)、面板和提示框的開關示範;頁面標題「設計規範」;素材從 `@/theme` 拿｜新寫,放 `app/design/`｜UI-01～UI-07、ACT-01～ACT-05、ERR-01、ERR-02
15. `docs/design.md`、`.claude/project.json`｜設計規範文件、專案設定｜照設計文件範本寫(選定方向 B3 和選的過程結論、表現強度「活潑」、跟通用規則不同的例外:字重 700～900、亮面漸層按鈕、提示框放射漸層底、緞帶和星星裝飾、裝飾邊框直接用原始色);`project.json` 加 `designDoc: "docs/design.md"`、`designPage: "/design"`｜照 `~/code/ai-config/loop/templates/design.md`｜UI-08
16. `public/theme/default/**`【難】｜素材檔｜使用者用 Gemini 生成五張原圖(指令和規格 `design/references/T-002-icon-prompts.md`,已交回,真的透明底;便利商店圖示有真實超商招牌,使用者重生);我切開、縮到規格尺寸、轉 WebP、照檔名放好;原圖縮到 1024px 寬的 PNG 放 `design/references/gemini/`(原檔 34MB 不進公開 repo)｜切圖步驟寫進 `theme/README.md`｜UI-06、UI-07
17. `design/mockups/v1-visual.html`【難】｜設計圖｜把 `v1.html` 每一頁(開場、地圖、清單、詳細面板、手機、空的錯的)套上 B3 和 token 值,用真的素材圖;載入中、空結果、地圖錯誤、404、斷線都畫;沿用 `_kit.css` 的切頁骨架｜沿用 `design/mockups/v1.html` 的頁面結構｜UI-09
18. 文件｜`docs/tech-v1.md` 工作拆分 T-002 列和「常數與設定」的設計 token 行、決策紀錄加兩筆(Tailwind 4、素材改 Gemini);`docs/product.md`「設計」段指到 `docs/design.md` 和設計圖;`docs/architecture.md` 主題素材那列補「頁面只從 `theme/index.ts` 拿」、「新東西放哪」補一列「範例頁 `/design` 的互動元件放 `app/design/_components/`」;`scripts/README.md` 補 webp;`README.md` 資料夾清單;新建 `components/README.md`、`theme/README.md`;更新 `app/README.md`、`tests/README.md`｜沿用各檔既有段落｜無(文件)

## 範圍對照

- AC-1 → 作法 15(決定寫進 `docs/design.md`)
- AC-2 → 作法 3、7～14
- AC-3 → 作法 7、14
- AC-4 → 作法 3(焦點框)、7、9～12
- AC-5 → 作法 5、16
- AC-6 → 作法 3、14(對比檢查表)
- AC-7 → 作法 17
- 規格「圖片載不到顯示文字」→ 作法 13;「減少動態」→ 作法 3、11、12
- 單的需求 5「頁面只透過一個入口拿素材」→ 作法 6
- 會不會改到需求以外的行為:會。全域樣式檔套到每一頁,首頁和試做地圖頁的字型、底色、行高會跟著變;避不開(token 一定要全域)。試做地圖頁的 Leaflet 樣式由它自己引入,用 REG-01、REG-02 確認還正常。

## 影響範圍

- 工具查到的:專案沒有設定 `impact.tool`,沒跑 graphify。
- 人工補的:
  - `app/layout.tsx` 被所有頁面共用:首頁、`/spike-map/` 會吃到全域樣式(REG-01、REG-02)。
  - `eslint.config.mjs` 加規則:沿用 `boundary()`,同一個檔只會落在一組規則(檔頭註解)。A 組(`app/**`、`theme/**`)拆成 `app/**`、`theme/**` 兩組,檔案不重疊,`app/**` 那組多一條;ACT-06 用暫時檔驗新規則和原本的「不引用爬蟲」都還在。
  - `scripts/serve-static.mjs` 加 webp:e2e 的靜態伺服器,改完跑 `npm run test:e2e`。
  - `package.json` 加套件:`npm run check` 含 `npm audit`,裝完要過。
  - `.claude/project.json` 加欄位:`/task`、`/design` 讀它。
  - 合併時跟 T-003 對齊:`theme/types.ts` 的 `IndustryId`、`MoneyTier` 要換成引用 `lib/brands/constants.ts`(T-003 還沒合)。

## 作法選擇

- 選了:
  - 風格方向 B3(卡通手遊加色,照使用者用 Gemini 生的參考圖,補彈窗裝飾、笑臉星星進度條、亮面按鈕、軟布條緞帶)。
  - 樣式寫法 Tailwind 4。
  - 素材用 Gemini 生成,透明底;工程負責切圖和壓縮。
- 沒選:
  - A 像素冒險、C 系統視窗:使用者看過小樣沒選。
  - C1 星際艦橋、C2 霓虹賽博:使用者覺得難讀。
  - B1、B2:使用者覺得還不夠活潑,改照參考圖做 B3。
  - CSS Modules:不加套件,但每個元件多一個樣式檔;使用者選 Tailwind,跟 task-board 一致。
  - SpriteCook:剩 40 點,每張 8～9 點,只夠一輪、不夠重畫;改 Gemini(單已改)。

## 階段紀錄

- S1 開工:從 `dev` 切 `feat/T-002-design-system`(worktree 內);檔位陪跑(大改動,上層對話指定)。
- S2 釐清:大改動(共用元件、全域樣式、新頁面、加套件);風格經四輪小樣定 B3、樣式用 Tailwind 4、素材改 Gemini(單的需求 6、待問、不做已改,使用者同意);成就徽章素材不做。
- S7 對齊:commit 兩筆後移到最新 dev(含 T-003),解了 `app/README.md`、`eslint.config.mjs`、`tests/README.md`、`docs/tech-v1.md` 的衝突(兩邊都留);`theme/types.ts` 改從 `lib/brands/constants.ts` 拿 id,常數檔拿掉重複的名稱;主題匯出改名 `MONEY_TIER_IDS`。重驗:`npm run check`(單元 30 條)、e2e 21 條全過。
- S8 回饋:寫回潛規則表兩條;單元測試設定補 `@/` 別名(改前 `theme/types.ts` 用 `@/` 會報「Cannot find package '@/lib/brands/constants'」,改後單元 30 條、e2e 21 條全過);單和 plan 改 done。
- S7 送出:PR #3 開到 dev。
- S7 送出(前):驗收把關 7 條全部達成;commit 前使用者說沒看到設計圖本身,UI-09 退回重新確認;補傳檔案後使用者回覆「定案」。
- S5 驗證:完整驗證 23 條自動、3 條手動全勾;關鍵測試用弄壞驗證確認抓得到錯;驗證版本 tree:2a25974eaa05。
- S6 審查:三份改動審查沒有 🔴,使用者決定全部照建議改,已改並重驗。
- S4 實作:主對話自己做(元件、樣式、範例頁彼此綁在一起,多數步驟標【難】,沒派便宜模型);停下來問 0 次、升級 0 次。實作時補的(沒寫在 plan 的小決定):Button 多一個 `ghostOnDark`(提示框裡的「略過」)、多三個文字樣式 `type-button-sm`、`type-button-lg`、`type-chip`、多一個 `CloseIcon.tsx`、範例頁元件狀態多一格「焦點」、ERR-02 的判斷改成看動畫名稱(樣本用 animation 不用 transition)。測試是寫完程式才寫,先失敗的佐證改用弄壞驗證補(S5)。
- S3 plan:審查修正後可做,🔴 全部照改(含開場文案改回「是否接受轉生?」加兩顆「是」和「略過」小字、原圖縮到 1024px 才進 repo),使用者確認 plan;19 步;測試分介面、狀態、行為、異常、迴歸、單元六類,大多寫成 e2e 自動測試。

## 修改檔案

正式改動:

- [修改] `package.json`、`package-lock.json` — 加 Tailwind 4 兩個套件
- [新增] `postcss.config.mjs` — PostCSS 設定
- [新增] `app/globals.css` — 全部 token 和全域樣式
- [修改] `app/layout.tsx` — 引入全域樣式、body 底色和字
- [修改] `eslint.config.mjs` — 頁面只能從 `@/theme` 拿素材
- [新增] `theme/index.ts`、`theme/types.ts`、`theme/default/copy.ts`、`theme/default/assets.ts` — 主題入口、型別、文案、圖片對照表
- [新增] `components/ui/BottomSheet.tsx`、`components/ui/Button.tsx`、`components/ui/Card.tsx`、`components/ui/CloseIcon.tsx`、`components/ui/FilterChip.tsx`、`components/ui/Icon.tsx`、`components/ui/SidePanel.tsx`、`components/ui/SystemDialog.tsx`、`components/ui/Tag.tsx`、`components/ui/cx.ts`、`components/ui/useDialogFocus.ts` — 共用元件(`cx.ts` 是組 class 的小工具、`CloseIcon.tsx` 是關閉按鈕的叉叉圖示)
- [新增] `app/design/_components/ComponentSection.tsx`、`app/design/_components/ContrastSection.tsx`、`app/design/_components/IconSection.tsx`、`app/design/_components/MotionSection.tsx`、`app/design/_components/OverlaySection.tsx`、`app/design/_components/Section.tsx`、`app/design/_components/TokenSections.tsx`、`app/design/_components/tokens.ts`、`app/design/page.tsx` — 設計範例頁
- [新增] `app/styles/effects.css` — 亮面、提示框外框、進場動畫(改動審查決定從 `globals.css` 拆出)
- [新增] `public/theme/default/brand/logo.webp`、`public/theme/default/intro/hero.webp`、`public/theme/default/jobs/breakfast.webp`、`public/theme/default/jobs/coffee.webp`、`public/theme/default/jobs/convenience.webp`、`public/theme/default/jobs/drink.webp`、`public/theme/default/jobs/duckHead.webp`、`public/theme/default/jobs/eggCake.webp`、`public/theme/default/jobs/fastFood.webp`、`public/theme/default/jobs/fried.webp`、`public/theme/default/jobs/fruit.webp`、`public/theme/default/jobs/laundry.webp`、`public/theme/default/tiers/pension.webp`、`public/theme/default/tiers/richDad.webp`、`public/theme/default/tiers/savings.webp`、`public/theme/default/tiers/secret.webp`、`public/theme/default/tiers/severance.webp`、`public/theme/default/ui/coin.webp`、`public/theme/default/ui/crown.webp`、`public/theme/default/ui/medallion.webp`、`public/theme/default/ui/money-bag.webp`、`public/theme/default/ui/sparkle.webp`、`public/theme/default/ui/star-face.webp`、`public/theme/default/ui/star.webp`、`public/theme/default/ui/swords.webp` — 職業、裝飾、門檻、開場角色、logo 圖
- [修改] `.claude/project.json` — `designDoc`、`designPage`
- [修改] `scripts/serve-static.mjs` — 認得 `.webp`
- [修改] `vitest.config.mts` — 單元測試認得 `@/`(跟 `tsconfig.json` 一致;使用者決定在這個 PR 修)
- [修改] `docs/pitfalls.md` — 補兩條潛規則(減少動態全站生效、樣式名稱要逐字寫)
- [修改] `lib/brands/constants.ts`、`lib/brands/README.md` — 合併 T-003 後對齊:拿掉職業名、圖示 key、門檻名稱(名稱只留主題素材;使用者同意 ①)

測試、文件、展示:

- [新增] `tests/e2e/design.spec.ts` — 範例頁的介面、行為、異常測試
- [新增] `tests/unit/theme.test.ts` — 主題對照表完整性
- [新增] `docs/design.md` — 設計規範
- [修改] `docs/tech-v1.md`、`docs/product.md`、`docs/architecture.md`、`README.md`、`app/README.md`、`tests/README.md`、`scripts/README.md` — 指到新東西
- [新增] `components/README.md`、`theme/README.md`
- [新增] `design/mockups/v1-visual.html` — 設計圖
- [新增] `design/mockups/T-002-directions.html` — 風格方向小樣(B3)
- [新增] `design/references/T-002-gemini-B1.jpg`、`design/references/T-002-icon-prompts.md`、`design/references/gemini/1-jobs.png`、`design/references/gemini/1b-convenience.png`、`design/references/gemini/2-ui.png`、`design/references/gemini/3-tiers.png`、`design/references/gemini/4-hero.png`、`design/references/gemini/5-logo.png` — 參考圖、素材指令、Gemini 原圖(縮到 1024px 寬)
- [新增] `design/references/directions/dir-A.png`、`design/references/directions/dir-B.png`、`design/references/directions/dir-B1.png`、`design/references/directions/dir-B2.png`、`design/references/directions/dir-B3.png`、`design/references/directions/dir-C.png`、`design/references/directions/dir-C1.png`、`design/references/directions/dir-C2.png` — 四輪風格方向小樣截圖(AC-1 佐證;使用者在定案那一輪回覆「都定案」,沒有要求拿掉)
- [修改] `tickets/T-002.md`、[新增] `plan/T-002-plan.md`、`plan/T-002-review.md`

## 測試項目

e2e 都在 `tests/e2e/design.spec.ts`,打開 `/design/`(打包版,`npm run test:e2e`)。桌機寬 1280×800,手機寬 375×812。佐證寫測試名稱和通過輸出;手動的附截圖。

### 介面(UI)

- [x] **UI-01** 範例頁列出全部 token(AC-2)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;token 數等於 `TOKEN_COUNT`,每格標籤等於 token 名,色塊背景都不是透明
  - 前置:`/design/`;token 清單由範例頁自己的資料檔 `app/design/_components/tokens.ts` 定義
  - 預期:顏色、字、間距、圓角、陰影、動態六個區塊都在;每個 token 樣本旁的文字等於 token 名
  - 判斷:六個區塊標題各找得到一個;每個 `[data-token]` 元素的 `data-token` 值等於旁邊標籤文字;顏色樣本的計算後背景色不是 `rgba(0, 0, 0, 0)`;數量等於 `tokens.ts` 匯出的清單長度
  - 佐證:測試輸出
- [x] **UI-02** 每個元件五種狀態並排(AC-2)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;三種按鈕外觀、篩選按鈕、卡片的滑過、按下、選取都跟一般不同,停用有 `disabled`(元件區截圖 `design-components.png` 已給使用者)
  - 前置:`/design/` 元件區
  - 預期:`Button`(四種外觀)、`FilterChip`、`Card`(互動)各有一般、滑過、按下、停用、選取五格;`Tag` 有兩種外觀
  - 判斷:每個元件的 `[data-sample-state]` 五個值都找得到;「滑過」「按下」「選取」各自的計算後 `background-image`、`background-color`、`box-shadow`、`filter` 四個值串起來,跟「一般」不相等;「停用」的按鈕有 `disabled` 屬性
  - 佐證:測試輸出,加一張元件區截圖
- [x] **UI-03** 手機寬度不破版、按鈕至少 44px(AC-3)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;375 寬沒有左右捲動、所有按鈕 ≥ 44px。弄壞驗證:拿掉 `FilterChip` 的 `min-h-11` → 「珍奶鍊金術師」高度不足而失敗
  - 前置:視窗 375×812,`/design/`
  - 預期:沒有左右捲軸;所有按鈕和篩選按鈕至少 44px 高
  - 判斷:`document.documentElement.scrollWidth <= window.innerWidth`;每個 `button` 的 `getBoundingClientRect().height >= 44`(不四捨五入)
  - 佐證:測試輸出,加手機截圖
- [x] **UI-04** 平板、桌機不破版(規格:顯示)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;768、1280 寬都沒有左右捲動
  - 前置:視窗 768×1024、1280×800 各一次
  - 判斷:`scrollWidth <= innerWidth`
  - 佐證:測試輸出
- [x] **UI-05** 文字和背景對比符合 AA(AC-6)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;28 組全過。弄壞驗證:`--slate-600` 改淺 → 「次要文字/頁面底 2.08」失敗。另外實測主要按鈕漸層底(審查提出):改後按鈕 25%～75% 高度 4.62～7.19、金色按鈕 6.20～8.56(截圖取樣)
  - 前置:`/design/` 的對比檢查表,每列是一組「文字 class × 底色 class」(清單在 `tokens.ts` 的 `CONTRAST_PAIRS`,class 字串逐字寫出,涵蓋元件和設計圖用到的每一組,含按鈕白字配青綠底的中間色、深藍提示框白字、金黃按鈕深棕字)
  - 預期:每組算出的對比
  - 判斷:每列計算後的 `background-color` 不是 `rgba(0, 0, 0, 0)`;用計算後的 `color` 和 `background-color` 照 WCAG 相對亮度公式算;一般文字 ≥ 4.5,`large: true` 的組(24px 以上,或 19px 以上粗體)≥ 3;焦點框色對它所在底色 ≥ 3
  - 佐證:測試輸出,列出每組比值
- [x] **UI-06** 素材放在主題資料夾、尺寸和大小合規格(AC-5)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;25 張圖都 200、`image/webp`、未超過大小,實際尺寸 128×128／480×720。弄壞驗證:靜態伺服器拿掉 webp → content-type 不符而失敗
  - 前置:`theme` 匯出的每一個圖片路徑
  - 預期:每張都載得到、尺寸對、檔案沒超過上限
  - 判斷:對每個路徑 `request.get` 回 200、`content-type` 是 `image/webp`、內容長度 ≤ 規格表上限(職業和 logo 15 KB、裝飾和門檻 10 KB、開場角色 80 KB);先把圖示區捲進畫面、等每個 `img` 的 `complete` 為真,`naturalWidth`、`naturalHeight` 等於規格(128×128、開場角色 480×720)
  - 佐證:測試輸出
- [x] **UI-07** 小尺寸認得出來、風格一致(AC-5)手動 — ✅ 佐證:手動,範例頁圖示區截圖(24／30／48)給使用者,使用者回覆「都定案」(2026-12-10)
  - 前置:`/design/` 圖示區,每個圖示 24／30／48 三種大小
  - 預期:30px(地圖點大小)時 10 個職業分得出來;整組線條粗細、上色方式一致
  - 判斷:截圖給使用者確認
  - 佐證:截圖、使用者回覆
- [x] **UI-08** 選定方向寫進設計規範(AC-1)手動 — ✅ 佐證:實跑,`docs/design.md`「風格方向」段寫了 B3 和沒選的方向;四輪小樣截圖在 `design/references/directions/`
  - 預期:`docs/design.md` 有「風格方向」段寫 B3、沒選的方向和原因
  - 判斷:讀檔確認段落存在
  - 佐證:檔案段落
- [x] **UI-09** 設計圖涵蓋線框圖每一頁、使用者定案(AC-7)手動 — ✅ 佐證:手動,單一檔案版設計圖 `設計圖-v1-visual.html`(圖片內嵌,六頁可切換)和六頁原尺寸截圖給使用者,看過後回覆「定案」(2026-12-10)
  - 前置:`design/mockups/v1-visual.html`
  - 預期:開場、地圖、清單、詳細面板、手機、空的錯的都有;每頁跟 `v1.html` 同一頁並排截圖
  - 判斷:六頁都有,使用者說定案
  - 佐證:並排截圖、使用者回覆

### 狀態(STATE)

- [x] **STATE-01** 停用的按鈕跟一般的長得不一樣,而且點不到(AC-2)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;停用看起來不同、強制點擊後計數維持 0。弄壞驗證:拿掉停用的透明度 → 外觀相同而失敗
  - 前置:`/design/` 的停用按鈕樣本(有自己的點擊計數 `[data-click-count="disabled-button"]`)
  - 判斷:有 `disabled` 屬性;計算後 `opacity` 或 `filter` 跟一般樣本不相等;`click({ force: true })` 之後那個計數維持 0
  - 佐證:測試輸出
- [x] **STATE-02** 篩選按鈕選取和沒選(AC-2)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過
  - 前置:`/design/` 可操作的 `FilterChip` 樣本,初始沒選
  - 判斷:初始 `aria-pressed="false"`;點一下變 `"true"`,背景跟沒選時不相等;再點回 `"false"`
  - 佐證:測試輸出
- [x] **STATE-03** 卡片的選取狀態(AC-2)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過
  - 前置:`/design/` 可操作的 `Card` 樣本
  - 判斷:點一下後 `aria-pressed="true"`,外框陰影跟沒選時不相等
  - 佐證:測試輸出

### 行為(ACT)

- [x] **ACT-01** 只用鍵盤走過範例頁的元件,每個都看得到焦點框(AC-4)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;元件區每個按鈕都輪得到、焦點框 2px。弄壞驗證:焦點框改 `outline: none` → 失敗
  - 前置:`/design/` 元件區;從元件區標題前一個元素開始按 Tab
  - 步驟:1. 連按 Tab 直到離開元件區 2. 每一步讀目前焦點元素
  - 預期:每個可操作樣本都輪得到;焦點元素有焦點框
  - 判斷:輪到的元素集合包含元件區所有沒停用的 `button`;每一步 `outline-style` 不是 `none` 且 `outline-width` ≥ 2px
  - 佐證:測試輸出
- [x] **ACT-02** 側邊面板:焦點、Esc、焦點回去(AC-4、技術設計可存取性)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過。弄壞驗證:關閉時不還焦點 → 焦點沒回到打開按鈕而失敗
  - 步驟:1. 用鍵盤聚焦「打開側邊面板」按 Enter 2. 讀焦點 3. 按 Esc 4. 讀焦點
  - 預期:1. 面板出現 2. 焦點在面板標題 3. 面板消失 4. 焦點回到「打開側邊面板」
  - 判斷:`getByRole('dialog', { name: '側邊面板範例' })` 可見再不可見;`document.activeElement` 依序是標題、打開按鈕
  - 佐證:測試輸出
- [x] **ACT-03** 手機底部面板:展開收起、Esc(AC-3、AC-4)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過
  - 前置:視窗 375×812
  - 步驟:1. 按「打開底部面板」 2. 按把手按鈕 3. 再按把手 4. 按 Esc
  - 預期:1. 面板在下方、`data-snap="peek"` 2. `data-snap="full"` 3. 回 `peek` 4. 面板關閉、焦點回到打開按鈕
  - 判斷:讀 `data-snap` 屬性和 `document.activeElement`
  - 佐證:測試輸出
- [x] **ACT-04** 系統提示框:焦點在框內循環、Esc(AC-4)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過
  - 步驟:1. 按「打開系統提示」 2. 讀焦點 3. 連按 Tab 三次 4. 按 Esc
  - 預期:1. 提示框出現,標題「你已被 AI 取代。」 2. 焦點在第一個「是」 3. 焦點一直在框內的兩個按鈕之間 4. 框關閉、焦點回到打開按鈕
  - 判斷:每次 Tab 後 `dialog.contains(document.activeElement)` 為真
  - 佐證:測試輸出
- [x] **ACT-05** 篩選按鈕用空白鍵和 Enter 切換(AC-4)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過
  - 步驟:1. 聚焦可操作的 `FilterChip` 按空白鍵 2. 按 Enter
  - 判斷:`aria-pressed` 依序變 `"true"`、`"false"`
  - 佐證:測試輸出
- [x] **ACT-06** 頁面只能從 `@/theme` 拿素材(單的需求 5)自動,弄壞驗證 — ✅ 佐證:實跑,暫時檔 `app/design/_lint-probe.tsx` 三行 import:`@/theme/default/assets`、`../../theme/default/copy` 報新規則,`@/crawler/x` 報原本的不引用爬蟲;eslint 結束碼 1,檔已刪
  - 步驟:1. 建暫時檔 `app/design/_lint-probe.tsx` 寫 `import { x } from "@/theme/default/assets"` 2. 跑 `npx eslint app/design/_lint-probe.tsx` 3. 改成 `../../theme/default/assets` 再跑 4. 刪掉暫時檔
  - 預期:兩次都報 `no-restricted-imports`;原本 A 組的「不引用爬蟲」規則還在(同一個暫時檔加一行 `import "@/crawler/x"` 也報錯)
  - 判斷:eslint 結束碼 1,訊息含新規則的說明文字
  - 佐證:指令輸出

### 異常與邊界(ERR)

- [x] **ERR-01** 圖片載不到顯示職業名稱,不顯示破圖(規格:錯誤)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過。弄壞驗證:載不到時不換文字 → 圖示區還有職業 img 而失敗
  - 前置:`page.route('**/theme/default/jobs/*.webp', r => r.abort())` 後打開 `/design/`,把圖示區捲進畫面
  - 預期:職業圖示的位置顯示職業名稱文字(例如「珍奶鍊金術師」)
  - 判斷:`img[src*="/theme/default/jobs/"]` 數量為 0;10 個職業名稱在圖示區各至少一個可見(`getByText(名稱).first()`)
  - 佐證:測試輸出
- [x] **ERR-02** 開了「減少動態」不位移、內容照樣看得到(規格:體驗)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過。弄壞驗證:拿掉全域減少動態規則和面板淡入備案 → 面板 transform 不是 none 而失敗
  - 前置:`page.emulateMedia({ reducedMotion: 'reduce' })`
  - 步驟:1. 打開側邊面板 2. 打開系統提示框
  - 預期:兩個都看得到;動畫沒有位移
  - 判斷:面板和提示框計算後 `transform` 是 `none`,`opacity` 最後是 `1`;動態樣本按「重播」後 `animation-name` 不是 `rise-in`(有位移的那支)、`transform` 是 `none`
  - 佐證:測試輸出
- [x] **ERR-03** 範例頁沒有主控台錯誤(規格:錯誤)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;素材到齊,打開三個彈出元件、捲到圖示區,沒有主控台錯誤
  - 判斷:載入 `/design/` 並打開三個彈出元件,`console` 的 error 數量是 0
  - 佐證:測試輸出

### 迴歸(REG)

- [x] **REG-01** 既有的首頁和試做地圖測試照樣通過(影響範圍:全域樣式、套件)自動 — ✅ 佐證:實跑,`tests/e2e/smoke.spec.ts` 三條全過;`npm run check` 全過(型別、lint、單元 3 條、`npm audit` 0 個漏洞)
  - 判斷:`tests/e2e/smoke.spec.ts` 的 UI-01～UI-03 全過;`npm run check` 全過(含 `npm audit`)
  - 佐證:指令輸出
- [x] **REG-02** 首頁吃到全域字型和底色(影響範圍:`app/layout.tsx`)自動 — ✅ 佐證:實跑,`npx playwright test`(打包版)21 條全過;首頁 body 底色 `rgb(251, 247, 238)`、字型開頭 `-apple-system`
  - 判斷:`/` 的 `body` 計算後 `background-color` 等於 `rgb(251, 247, 238)`(`--cream-100`)、`font-family` 開頭是 `-apple-system` 或 token 定義的第一個字型
  - 佐證:測試輸出

### 單元(UNIT)

- [x] **UNIT-01** 每個職業和門檻都有素材(AC-5)自動 — ✅ 佐證:實跑,`npm run test:unit` 通過
  - 前置:`theme.assets`
  - 判斷:`Object.keys(theme.assets.jobs)` 等於 10 個 `IndustryId`;每個有 `icon`(以 `/theme/default/jobs/` 開頭、`.webp` 結尾)、`colorVar`(以 `--color-job-` 開頭)、`label`(非空);門檻 5 級同理
  - 佐證:`npm run test:unit` 輸出
- [x] **UNIT-02** 文案都有值(需求 5)自動 — ✅ 佐證:實跑,`npm run test:unit` 通過
  - 判斷:`theme.copy` 每個欄位是非空字串或非空字串陣列;開場標題等於「你已被 AI 取代。」
  - 佐證:`npm run test:unit` 輸出

### 防呆對照

- 錯誤(圖片載不到顯示職業名稱):`Icon` 的 `onError` 換成文字 → ERR-01
- 顯示(手機、平板、桌機):範例頁響應式、按鈕最小高度 → UI-03、UI-04
- 顯示(深色模式不做):不寫深色對應,`globals.css` 只有一套 → 不需測試
- 體驗(減少動態):`globals.css` 的 media query 和元件的進場動畫 → ERR-02
- 狀態與流程(元件狀態):→ UI-02、STATE-01～03

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:8616a20c15aa(對齊 T-003 後重驗)。自動測試是寫完程式才補的,「先失敗」改用弄壞驗證佐證(註明在各條)。

## 驗收把關

派了 `acceptance-reviewer`(大改動,過程中有自己決定的事、審查後改過 plan)。把關版本:tree:2a25974eaa057970964219725726a24b8d59826d;第 1 次把關。原樣貼上:

結論:7 條驗收條件全部達成。有一件事建議重跑確認:佐證寫「e2e 21 條全過」,但現在測試檔裡是 23 條(範例頁 19 條、首頁字型底色 1 條、原本的冒煙測試 3 條),數字對不上。我這邊不能啟動服務,所以沒辦法自己重跑 e2e。

| 驗收條件 | 第一段 | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 選風格方向寫進規範 | 不適用 | ✅ 達成 | UI-08 | `docs/design.md:9-17`、`design/references/directions/` | 「風格方向」段寫了選定的 B3、沒選的方向和原因。四輪小樣截圖 8 張都在。「使用者選了」這件事只能從文件推斷,看不到其他紀錄。 |
| AC-2 token 與元件狀態 | 不適用 | ✅ 達成 | UI-01、UI-02、STATE-01～03 | `app/design/_components/ComponentSection.tsx:14-37`、`components/ui/Button.tsx:13-27` | 測試檢查四種按鈕、篩選按鈕、卡片的五種狀態;範例頁的「滑過／按下」樣本套的是跟真的滑過同一組樣式。標籤只檢查兩種外觀;側邊面板、底部面板、提示框沒有這五種狀態。如果單上的「每個元件」要包含它們,這裡算不足。 |
| AC-3 手機不破版、按鈕至少 44px | 不適用 | ✅ 達成 | UI-03、ACT-03 | `tests/e2e/design.spec.ts:68-77` | 375 寬、全頁每顆按鈕都量高度,沒有四捨五入。佐證附了故意弄壞的驗證。 |
| AC-4 只用鍵盤操作、看得到焦點框 | 不適用 | ✅ 達成 | ACT-01～05 | `tests/e2e/design.spec.ts:190-269` | 元件區每顆按鈕都輪得到、焦點框至少 2px;三種彈出元件都測了打開、Esc 關閉、焦點回到原本的按鈕。 |
| AC-5 職業圖示和開場角色圖 | 不適用 | ✅ 達成 | UI-06、UI-07、UNIT-01 | `public/theme/default/jobs/`(10 張)、`public/theme/default/intro/hero.webp`、`tests/unit/theme.test.ts` | 檔案都在主題素材資料夾;大小、尺寸由 UI-06 檢查。「風格一致、小尺寸認得出來」靠 UI-07 手動截圖,使用者回覆「都定案」。plan 備註原本說「便利商店圖示要重新生成,換上之前 UI-07 不勾」,重新生成的原圖 `1b-convenience.png` 已經在。 |
| AC-6 對比符合 WCAG AA | 不適用 | ✅ 達成 | UI-05 | `app/design/_components/tokens.ts:115`(`CONTRAST_PAIRS`)、`tests/e2e/design.spec.ts:91-120` | 量的是清單上列的文字和底色組合,不是逐一量每個元件;漸層按鈕另外用截圖取樣量過。 |
| AC-7 設計圖涵蓋每一頁、使用者定案 | 不適用 | ✅ 達成 | UI-09 | `design/mockups/v1-visual.html:161-166` | 六頁(開場、地圖、清單、詳細面板、手機、空的錯的)都有;定案的佐證是使用者回覆「都定案」(手動)。 |

- 多做的:大改動不在這裡查(需求盲審已做)。
- 超出範圍:沒有(比對腳本的結果)。
- 影響範圍少列:大改動不在這裡查。
- 兩段判定不一樣:不適用(大改動)。
- 單寫得不清楚:AC-2 的「每個元件」有沒有包含標籤、側邊面板、底部面板、提示框,單上沒講清楚。目前的做法是只對按鈕、篩選按鈕、卡片要求五種狀態。
- plan 前後不一致:「審查結果」段寫「等使用者決定」,階段紀錄 S6 寫「已照改並重驗」。

主對話處理:e2e 條數實查 `npx playwright test --list` 是「Total: 21 tests in 2 files」(範例頁 17 條、首頁字型底色 1 條、冒煙 3 條),佐證的 21 條正確,把關數錯;「審查結果」段已改成一致。

## 審查結果

- plan 審查:修正後可做;🔴 主要是實作清單的變數名、會必定失敗的測試、元件狀態樣式沒寫完、開場文案;使用者決定全部照改(含 🟡),已改。完整見 `plan/T-002-review.md`。
- 改動審查:三份都沒有 🔴;🟡 集中在元件寫了半透明色碼、清單和動畫 class 寫兩份、全域樣式檔超過 300 行;要決定的有主要按鈕漸層上的白字對比、原圖裡的超商招牌、職業名稱放哪一層、元件內建的「關閉」等文字;使用者決定全部照建議改,已改並重驗。
- 完整紀錄:`plan/T-002-review.md`

## 備註

- 已跟 T-003 對齊(見階段紀錄 S7 對齊)。
- 素材原圖已交回;便利商店圖示等使用者重生,換上之前 UI-07 不勾;ERR-03 等素材到齊才驗(缺圖會 404 印錯誤)。
- 文件要更新的見作法 18。
