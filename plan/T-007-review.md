# T-007 審查紀錄

## 2026-12-10 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer
結論:修正後可做。作法方向對,單上每條驗收條件都有對應的步驟和測試;但有兩個寫法照做會直接壞掉(篩選和面板完全沒反應、關面板後焦點回不到那一列),既有外框測試會壞一條,幾條新測試照寫會量不過。

超出範圍
- 第 2 步把既有 `formatMoney` 改成用 `isMoneyDisclosed` 判斷,需求用不到,且跟「影響範圍:既有函式不改」矛盾。收斂:`formatMoney` 不動,只新增 `isMoneyDisclosed`。

🔴 必修
- [現在] 改網址時第一個參數傳 `window.history.state` 會讓 Next 不更新 `useSearchParams`(篩選、開關面板都沒反應)。已確認。證據:`node_modules/next/dist/client/components/app-router.js:289-296`(帶 `__NA` 就直接呼叫原生 pushState)、同檔 :94-109、:128-140。建議:第 7、16 步的 `pushState`／`replaceState` 第一個參數改傳 `null`,刪掉「註:第一個參數傳 window.history.state」。
- [現在] 點「總部縣市」格子開面板,Esc 後焦點回不到品牌名按鈕(ACT-06、AC-6 失敗)。已確認。證據:`components/ui/useDialogFocus.ts:33,62`。建議:第 12 步每列 `onClick` 改成先把焦點移到該列的 `button[data-brand-id]` 再 `onSelect(id)`。
- [現在] 既有外框測試會壞:`tests/e2e/shell.spec.ts:250` 找大標題「清單」,新頁是「品牌清單」。建議:改成 `name: theme.copy.list.heading`,並把這個檔加進「修改檔案」。
- [現在] UI-07 要求面板連結手機 ≥ 44px,但「資料來源」連結只用 `TEXT_LINK_CLASS`(12px 字)。證據:實作清單第 17 步、`app/_components/links.ts:13`。建議:改成 `cx(TEXT_LINK_CLASS, "inline-flex min-h-11 items-center sm:min-h-8")`(照 `SiteFooter.tsx:9`),說明會連結同。
- [現在] M-ACT-08 預期官網按鈕在視窗內,但它在面板最後面,不捲動看不到。推測。建議:先 `scrollIntoViewIfNeeded()` 再 `toBeInViewport()`,並點一下確認開新分頁。
- [現在] 照做檢查要自己決定的地方:第 2 步非空斷言寫法;第 12 步金額格子 `type-body-sm` 和 `type-money` 並存(建議不加 `type-money`);第 17 步總投資大字字級未定(建議 `type-money`);第 18 步重設 `snap` 二選一(建議 `brand` 變 null 時 `setSnap("full")`);ACT-11 點擊在哪做(建議同一個 `page.evaluate` 裡記時間、點擊、等計數)。

🟡 建議
- [送出前] ACT-10 在排序選單按 ArrowDown,Mac 版 Chromium 可能是打開選單;第 5 步往後 Tab 到「清除篩選」可能超過 30 次。推測。建議:第 5 步改 Shift+Tab 往回找;第 2 步本機不過時改按 End 或以 CI 為準。
- [送出前] 防呆對照寫長品牌名換行 → UI-01,但 UI-01 沒量。已確認。建議:UI-01 加「guava-lab 名稱按鈕寬 ≤ 224px、高度 > 1 倍行高;沒有橫向捲動」。
- [送出前] 公司名在面板出現兩次(第 17 步第 3 點和第 6 點),設計圖 `v1-visual.html:272` 只在標題下一行「公司名 · 統編」。建議刪第 6 點的公司列,統編併進第 3 點那行。

⚪ 可略:實作清單放暫存資料夾重開機會不見;第 22 步 `coding-rules.md` 沒寫路徑;逗號被編成 `%2C`;說明會日期直接放原字串;`useIsMobile` 訂閱函式可搬到檔案最外層。

需要你決定
- 職業按鈕 10 個全列(建議)／照設計圖 6 個加「＋4」展開。
- 技術設計 T-009 那列補一句「面板加『在新頁開啟』」(建議)／不動。

已查證:Next 改網址實作、`useSearchParams` 外包 Suspense 打包出等待畫面;共用元件行為;主題 key 與文案測試;範例資料四種排序與篩選的預期順序;token 存在;外框測試走到 `/list/` 的幾條。

### 處理
使用者決定全部照建議(2026-12-10)。
- 超出範圍 `formatMoney`:採納,plan 作法 2、實作清單第 2 步改成只新增 `isMoneyDisclosed`,`formatMoney` 不動。
- 🔴 網址寫法:採納,親自查證 `app-router.js:289-296` 屬實;plan 作法 7、實作清單第 7、16 步第一個參數改 `null`。
- 🔴 焦點回列:採納,plan 作法 12、實作清單第 12 步列的 `onClick` 先聚焦品牌名按鈕。
- 🔴 外框測試:採納,親自查證 `shell.spec.ts:250` 屬實;plan 加作法 21b 和「修改檔案」一列。
- 🔴 連結高度:採納,plan 作法 17、實作清單第 17 步資料來源和說明會連結加 `inline-flex min-h-11 items-center sm:min-h-8`。
- 🔴 面板按鈕捲動:採納,M-ACT-08 改成先捲動再量,並點擊確認開新分頁(攔截請求不打外網)。
- 🔴 要自己決定的細節:採納,表格金額不用 `type-money`、總投資大字 `type-money`、`brand` 變 null 時 `setSnap("full")`、ACT-11 在同一個 `page.evaluate` 裡量。
- 🟡 ACT-10:採納,第 5 步改 Shift+Tab;第 2 步本機不過時停下回報。
- 🟡 長名字換行:採納,UI-01 加寬度、行高、橫向捲動判斷。
- 🟡 公司名重複:採納,只留標題下一行「公司名 · 統一編號」,UI-02 改量 `[data-company]`。
- ⚪ `coding-rules.md` 路徑:採納,補完整路徑;`useIsMobile` 訂閱函式搬到檔案最外層:採納。說明會日期:採納,查 `lib/brands/schema.ts:80` 允許帶時間,實作清單第 17 步改成一律經 `formatDate`。逗號編碼不改(讀回來結果一樣)。
- 需要決定:職業 10 個全列(UI-08 對照圖註明);技術設計 T-009 列補「在新頁開啟」(作法 22)。

## 2026-12-10 改動審查
審的版本:tree:0e1857d8b7df5beaba91ce1f8710b04cca55e778

### diff-blind-reviewer
結論:8 條需求、12 條驗收條件都找得到對應的程式;一處跟需求 6 不符,另外比對範圍混進一筆不屬於 T-007 的刪檔。

🔴 必修
- [現在] 面板開著時再點另一個品牌,關掉後焦點回到第一個品牌,需求要回到最後點的那列。推測。證據:`components/ui/useDialogFocus.ts:29-63`(只在打開時記焦點)、`components/ui/SidePanel.tsx:30`(`aria-modal="false"`,背後點得到)、`app/_components/brand/useBrandUrl.ts:45-47`(換品牌只改網址)。建議:`ListScreen.tsx` 用 ref 記最後點開的品牌 id,`brand` 從有值變 null 時把焦點放到 `[data-brand-id="<id>"]`;共用 `useDialogFocus` 不動;e2e 補「開 A、再開 B、按 Esc,焦點在 B」。

需要你決定
- 比對範圍多了刪除 `tickets.base`、`wishes.base`、`wishes/W-001.md`～`W-006.md`,來自分支上的 commit 268a04a(單和許願卡搬出專案)。① 保留(建議) ② 移出這張分支。
- `docs/tech-v1.md` T-009 列加「面板加『在新頁開啟』」:① 保留(建議) ② 拿掉。

高風險改動:網址同步直接用 `history.replaceState`／`pushState`／`back`(地圖頁會共用);`theme/types.ts` 加了必填的三組文案。

已查證:8 條需求、AC-1～AC-12、4 條「不做」;`npx vitest run tests/unit` 全過;沒跑 e2e。

### diff-convention-reviewer
結論:大致照專案慣例寫,沒有踩到已知的坑,也沒有資安漏洞;幾處不照慣例。

🟡 建議
- [送出前] ERR-04 單元測試沒測到東西:惡意字串放在品牌名稱,但 `BrandDetail` 不顯示品牌名稱;plan 要求的 `&lt;img…&gt;` 也沒斷言。證據:`tests/unit/list-filters.test.ts:65-68`。建議:改放 `company.name`,加 `expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;")`。
- [送出前] 五項費用順序重寫一份,專案已有 `FEE_KEYS`。證據:`app/_components/brand/BrandDetail.tsx:23-29`、`lib/brands/constants.ts:54`。建議:`FEE_KEYS.map((key) => ({ key, label: copy[key] }))`。

⚪ 可略:「是否過時」和「總部 = locations[0]」各寫三次,可加判斷函式;`BrandTable.tsx:23`、`BrandDetail.tsx:129` 用反引號拼 class,同類檔用 `cx`;文字連結 44px 寫法頁尾和面板各一份;手機篩選頂部漸層跟 `SiteHeader.tsx:11` 同一串;職業／門檻 id 兩個來源並存;ACT-11 的 `console.log` 是 plan 指定的佐證。

需要你決定
- 有字的地方用原始色當底或字色(`bg-[var(--gold-100)]`、`bg-[var(--cream-50)]`、`text-[var(--sky-600)]`,`BrandDetail.tsx:34,77`、`BrandTable.tsx:14,54`),設計規範只允許裝飾用原始色:① 這次照設計圖留著,另開單補用途色(建議) ② 這張就補,會動 `app/globals.css`。
- `META_SEPARATOR` 放在 `BrandDetail.tsx:15`,卡片跨模組拿:① 搬到 `lib/brands/constants.ts`(建議) ② 留著。

已查證:設定檔、架構、潛規則、設計規範、寫程式規則、資安規則、每個新檔和改過的檔;沒有 HTML 字串塞進畫面、沒有吞錯、沒有 `any`、沒有金鑰;網址只收 https、外連都有 `rel`;沒碰 plan 沒列的檔。

### arch-reviewer
結論:結構沒變亂,新檔案放對位置、引用方向對、沒有互相引用;地圖頁(T-008)可以直接沿用篩選和面板模組。

⚪ 可略:`BrandCards.tsx:9` 從 `BrandDetail.tsx` 拿分隔符;`useIsMobile` 放在 `brand/`,地圖頁要用會跨模組;架構文件「use client 不讀資料入口」lint 沒擋(既有缺口,這次沒違反)。

需要你決定
- 搜尋字兩個來源(網址 `q` 和 `ListScreen.tsx:32` 的 `queryText`),架構文件寫「同一份資料只有一個來源」:① 維持,在架構文件註明「輸入中的文字先存在畫面,網址是正式來源」(建議) ② 改成只用網址,打字時不去空白。

建議更新架構文件:共用畫面小工具(`fillCopy.ts`、`links.ts`)放 `app/_components/` 最上層;共用畫面 hook(`useIsMobile`)放哪裡;網址參數分工(`industry`／`tier`／`q` 篩選模組用 `replaceState`,`brand` 面板模組用 `pushState`,第一個參數一律 `null`)。

已查證:架構文件、技術設計、lint 邊界、所有新檔;引用方向沒繞圈;ESLint 沒報錯;新檔都在 300 行內;接口跟技術設計一致。

### 文件回讀(主對話)
新程式實際匯出的名稱(`useFilterUrl`、`useBrandUrl`、`brandIdFrom`、`telHref`、`mailtoHref`、`fillCopy`、`formatStoreCount`、`formatArea`、`isMoneyDisclosed`、`toggleIndustry`、`toggleTier`、`countActiveFilters`)跟 `docs/tech-v1.md` 共用接口段一致;T-009 列已補。

### 處理
- 🔴 焦點回到第一個品牌:實測屬實。新增 e2e ACT-12「開 A、再開 B、按 Esc」,先失敗:`Expected: "fried-knights" Received: "pearl-lab"`。
- 🔴 焦點:採納,`ListScreen.tsx` 記最後點開的品牌、面板關閉後把焦點放回那列(plan 作法 23);ACT-12 改完通過,ACT-06、M-ACT-08 照樣通過。
- 🟡 ERR-04 沒測到:採納,改放 `company.name` 並斷言 `&lt;img…&gt;`(`tests/unit/list-filters.test.ts`)。
- 🟡 費用順序重寫:採納,`FEE_ROWS` 改用 `FEE_KEYS`(plan 作法 24)。
- 原始色當文字底:照建議留著,plan 備註列為待開單。
- `META_SEPARATOR`:採納,搬到 `lib/brands/constants.ts`。
- 搜尋字兩個來源:照建議維持,`docs/architecture.md`「共用的寫法」註明例外。
- 架構文件三條:採納,`docs/architecture.md` 補共用小工具、共用 hook 位置、網址參數分工。
- 搬出單和許願卡的 commit 268a04a:照建議保留。
- T-009 列「在新頁開啟」:照建議保留。
- ⚪ 其他:不改。
- 改完重跑:`npm run check` 全過(單元 48 條、漏洞 0);全套 e2e 時 UI-07 量到面板按鈕 43.99999px,原因是面板進場位移動畫中量測的小數誤差,測試改成等動畫跑完再量(門檻不變),連跑三次通過。
