---
ticket: T-007
status: shipped
size: 大
mode: 陪跑
branch: feat/T-007-list
verified: tree:eff515d9563fee139663c765662cbe39296ee932
updated: 2026-12-10
---

# T-007 plan:清單頁、共用篩選、詳細面板

對應的單:T-007(放在個人單資料夾 `~/code/my-tickets/engineer-reborn-map/tickets/T-007.md`,用 `python3 ~/code/ai-config/hooks/scripts/card_location.py` 確認)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-12 全部通過;`npm run check`(型別、lint、單元測試、套件漏洞)和 `npm run test:e2e`(含既有 `design.spec.ts`、`shell.spec.ts`、`smoke.spec.ts`)全過;打包出來的 `/list/` 不靠 JavaScript 就有完整品牌表格;篩選、面板的程式放在地圖頁(T-008)可以直接拿去用的位置。
- 不做(工程面):不做地圖、地圖小卡(T-008);不做品牌頁 `/brands/<id>` 和面板裡「在新頁開啟」的連結(T-009,頁面還不存在);不換開場和梗文案(T-010);不動 `crawler/`;不改 `components/ui/` 既有元件的對外寫法(只在頁面層組合);不加套件;不顯示加盟表單網址 `formUrl`(單上的聯絡方式只列專線、LINE、email);排序不存網址(技術設計的網址格式只有 `industry`、`tier`、`q`、`brand`)。
- 分流:大(新流程:篩選 → 面板 → 官網;共用給地圖頁的篩選和面板模組;網址參數成為對外的分享格式)。

## 上游對照

- 技術設計「工作拆分」T-007 的項目:
  - 篩選模組(篩選列、網址 ↔ 篩選條件)→ 作法 4、6～9
  - 清單模組(表格、手機卡片、搜尋、排序)→ 作法 10～14
  - 品牌詳細內容和 `?brand=` 開關面板 → 作法 15～18
- 技術設計「共用接口」:`filterFromSearchParams(params)`、`filterToSearchParams(filter)` 照原本的名稱和參數做(作法 4);`matchesFilter`、`sortBrands`、`moneyTierOf`、`formatMoney`、`formatCount`、`formatDate` 沿用 `lib/brands/` 既有的;新增 `formatStoreCount`、`formatArea`(作法 2),寫回技術設計的接口段(作法 22)。
- 技術設計「狀態」網站篩選:打包出來是沒篩選的完整清單,進瀏覽器才套網址 → 作法 9(`Suspense` 的等待畫面就是沒篩選的清單)。
- 技術設計「網址」:`?industry=drink,fried&tier=severance,savings&q=珍奶`、`?brand=<id>` → 作法 4、16。
- 技術設計「出錯的情況」:網址參數亂填忽略、`?brand=` 不存在不開面板 → 作法 4、16。
- 技術設計「可存取性」:面板打開焦點在標題、Esc 關閉焦點回原處;篩選用真的按鈕 → 沿用 `components/ui/SidePanel.tsx`、`BottomSheet.tsx`、`useDialogFocus.ts`、`FilterChip.tsx`。
- 技術設計「安全」:爬來的文字當純文字、連結只收 `https:`(資料進來時 `lib/brands/schema.ts` 已擋)、`tel:`／`mailto:` 由畫面組 → 作法 17。
- 技術設計「效能」:篩選 100 毫秒內、清單頁不載地圖 → ACT-11、REG-04。
- 要先試做:技術設計沒有分給這張的。這張自己的風險「`useSearchParams` 外包 `Suspense` 時,打包出來的 HTML 是不是等待畫面裡的完整清單」在作法 9 先做最小版確認,失敗就停下回報(備案是作法選擇裡沒選的「自己讀 `window.location`」)。 結果:成功(2026-12-10,最小版 `ListView` 用 `useSearchParams` 外包 `Suspense`,範例資料打包後 `out/list/index.html` 11 個品牌名都在)。
- 架構:篩選放 `app/_components/filters/`、清單放 `app/_components/list/`、品牌詳細放 `app/_components/brand/`(畫面層,可引用 `@/lib/brands`、`@/theme`、`@/components/ui`;標 `"use client"` 的檔不引用 `@/lib/data`);新的顯示格式和單位文字放 `lib/brands/format.ts`、`constants.ts`;給人看的字放 `theme/default/copy.ts`。不新增層、不改 lint 邊界。
- 畫面:線框圖 `design/mockups/v1.html` 的清單頁、詳細面板、手機頁(清單卡片、篩選整頁);設計圖 `design/mockups/v1-visual.html` 的「清單」「詳細面板」「手機」三頁。用到的既有元件:`FilterChip`、`Tag`、`Card`、`Button`／`buttonClass`、`SidePanel`、`BottomSheet`、`Icon`、`useDialogFocus`;token:`bg-page`、`bg-surface`、`bg-tab`、`text-primary`、`text-secondary`、`text-link`、`border-default`、`border-strong`、`rounded-card`、`rounded-control`、`rounded-pill`、`shadow-raised`、`type-heading`、`type-title`、`type-body`、`type-body-sm`、`type-caption`、`type-chip`、`type-money`;裝飾用原始色 `--sky-600`(表頭字)、`--gold-100`(選取列)、`--cream-50`、`--cream-200`(欄位表)。不新增 token、不新增共用元件。

## 作法

細節(class、文字、改前改後、測試資料)在實作清單 `/private/tmp/claude-501/s/288868778884/scratchpad/T-007/brief.md`(不進版本;守門 hook 不讓寫進 `.git/`,放這個工作階段的暫存資料夾)。

1. `lib/brands/constants.ts`｜常數｜新增 `MAX_QUERY_LENGTH = 30`、`STORE_TEXT = { direct: "直營", franchise: "加盟", separator: "／" }`、`AREA_TEXT = { ping: "坪" }`、`DEFAULT_BRAND_SORT: BrandSort = "totalInvestmentAsc"`｜沿用同檔 `MONEY_TEXT`、`EMPTY_VALUE_TEXT` 的寫法｜UNIT-03、ERR-02
2. `lib/brands/format.ts`｜`formatStoreCount(storeCount: Brand["storeCount"]): string`、`formatArea(area: NonNullable<Brand["areaPing"]>): string`、`isMoneyDisclosed(money: Money \| undefined): boolean`｜`isMoneyDisclosed`:有 min 或 max 才算公開(畫面用它決定「未公開」要不要用次要色;`formatMoney` 不動)。門市數:兩個都 null →「—」;只有一個 →「加盟 18」;兩個都有 →「直營 5／加盟 40」。坪數:「10–20 坪」「10 坪起」「最高 20 坪」;min 等於 max →「10 坪」｜沿用同檔 `formatRange` 的區間寫法和 `COUNT_FORMAT`｜UNIT-03
3. `data/fixtures/brands.sample.json`｜`pearl-lab`、`donshan-duck`｜pearl-lab 補 `company.taxId: "12345678"`、`contacts.line: "https://line.pearl-lab.example.com/"`、`fees.deposit`(10 萬,原文「保證金 10 萬(本票)」)、`fees.fitout`(未公開,原文「裝潢設備 洽詢」);donshan-duck 的 `contacts.phone`、`contacts.email` 改 null;品牌數維持 11(使用者同意 2026-12-10)｜沿用同檔既有欄位格式｜UI-02、UI-03、REG-03
4. `app/_components/filters/filterParams.ts`｜`FILTER_PARAM`、`EMPTY_FILTER`、`filterFromSearchParams(params: URLSearchParams): BrandFilter`、`filterToSearchParams(filter: BrandFilter): URLSearchParams`、`countActiveFilters(filter): number`(職業數加門檻數)、`toggleIndustry(filter, id)`、`toggleTier(filter, id)`｜參數名 `industry`、`tier`、`q`;逗號分隔,不認得的值丟掉、重複的只留一個、順序照 `INDUSTRY_IDS`／`MONEY_TIER_IDS`;`q` 去前後空白再截到 30 字;空的不寫進網址｜新寫,放篩選模組(技術設計共用接口)｜UNIT-01、UNIT-02、UNIT-07、ERR-01、ERR-02
5. `app/_components/fillCopy.ts`｜`fillCopy(template: string, values: Record<string, string \| number>): string`｜把文案裡的 `{名稱}` 換成值;找不到的名稱原樣留著｜新寫,放 `app/_components/`(文案在主題素材只能是純字串,`tests/unit/theme.test.ts` UNIT-02)｜UNIT-06
6. `theme/types.ts`、`theme/default/copy.ts`｜`ThemeCopy.filters`、`ThemeCopy.list`、`ThemeCopy.brand`｜新增三組平的文字(全部是字串),原文見實作清單第 6 步｜沿用 `theme/default/copy.ts` 既有分組寫法｜REG-02
7. `app/_components/filters/useFilterUrl.ts`｜`useFilterUrl(): { filter: BrandFilter; updateFilter: (update: (current: BrandFilter) => BrandFilter) => void }`(`"use client"`)｜讀 `useSearchParams()` 轉成條件;`updateFilter(update: (current) => next)`:`current` 每次從 `window.location.search` 重新解析(連點兩下時 hook 的值還沒更新,用網址才不會丟掉第一下),只改 `industry`、`tier`、`q` 三個參數,其他參數(`brand`)原樣保留,`window.history.replaceState` 寫回｜沿用 Next 文件 `node_modules/next/dist/docs/app/getting-started/linking-and-navigating.md`「Native History API」(第一個參數傳 `null`:傳 `window.history.state` 會帶 Next 內部標記,Next 就不更新 `useSearchParams`,`node_modules/next/dist/client/components/app-router.js:289-296`);作法 4｜ACT-01、ACT-02、ACT-03
8. `app/_components/filters/FilterPanel.tsx`｜`FilterPanel({ filter, onToggleIndustry, onToggleTier, summary?, onClear? })`｜兩組 `FilterChip`(職業 10 個全部列出,不照設計圖收成 6 個加「＋4」(使用者決定 2026-12-10,UI-08 對照圖註明)、門檻 5 個),選了 `aria-pressed`,職業色、門檻色從 `theme.assets` 拿,選取徽章用 `theme.assets.ui.star`;「符合 N / 全部 M 個品牌」加進度條(前端 `starFace`);有傳 `summary` 才顯示計數和進度條,有傳 `onClear` 才放「清除篩選」(手機整頁兩個都不傳);切換用 `filterParams.ts` 的 `toggleIndustry`、`toggleTier`｜沿用 `components/ui/FilterChip.tsx`、設計圖 `.side`、`.count`、`.bar`｜ACT-01、ACT-03、ACT-10、UI-07
9. 【難】`app/list/page.tsx`、`app/_components/list/ListView.tsx`｜`ListPage`(伺服器元件)、`ListView({ brands })`(`"use client"`)｜頁面打包時 `loadBrands().brands` 傳給 `ListView`;`ListView` 裡 `<Suspense fallback={<ListScreen brands filter={EMPTY_FILTER} brand={null} …/>}><ListWithUrl brands /></Suspense>`;`ListWithUrl` 用作法 7、16 的 hook 拿網址狀態再畫 `ListScreen`。先做這一步的最小版,打包後用 `curl` 抓 `out/list/index.html` 確認 11 個品牌名都在,不在就停下回報｜沿用 `app/page.tsx:5` 打包時讀資料的寫法｜UI-05、ACT-02
10. `app/_components/list/ListScreen.tsx`｜`ListScreen(props)`(`"use client"`)｜版面:電腦左側篩選欄(`FilterPanel`,寬 288px)+ 右側內容;手機篩選欄藏起來,改由工具列的「篩選」按鈕開整頁。內容依序:工具列、結果(表格／卡片)或空結果、品牌面板。持有排序(`useState`,預設 `DEFAULT_BRAND_SORT`)和搜尋框文字(`useState`,初始值取網址的 `q`);算 `sortBrands(brands.filter((b) => matchesFilter(b, filter)), sort)`｜沿用 `lib/brands/derive.ts` 的 `matchesFilter`、`sortBrands`｜UI-01、ACT-04、ACT-05、STATE-01
11. `app/_components/list/ListToolbar.tsx`｜`ListToolbar({ query, onQueryChange, sort, onSortChange, onOpenFilters, activeFilterCount })`｜搜尋框 `<input type="search" maxLength={30}>`、排序 `<select>` 四個選項(標籤在上、高 44px);手機才出現的「篩選」按鈕(有選條件時後面帶數字)｜沿用設計圖 `.tools`、`.field`、`.input`;`Button` secondary sm｜ACT-04、ACT-05、ERR-02、ACT-10
12. `app/_components/list/BrandTable.tsx`｜`BrandTable({ brands, selectedId, onSelect })`｜`md` 以上才顯示的表格,七欄:品牌、轉生職業(`Tag` 職業色)、資金門檻(`Tag` 門檻色)、加盟金、總投資、門市數、總部縣市;品牌名是 `<button>`(鍵盤能開面板),整列也可以點,點整列時先把焦點移到那列的品牌名按鈕再開面板(關面板時焦點才回得來,`components/ui/useDialogFocus.ts:33,62` 只記打開前的焦點);金額格子用 `type-body-sm tabular-nums`,不用 `type-money`;選取列淡金底;過時品牌名下面加「資料可能過時」小字;長品牌名換行(最寬 192px);金額、縣市、標籤、表頭不折行,格子左右間距 8px｜沿用設計圖 `.tbl`;`formatMoney`、`formatStoreCount`、`moneyTierOf`｜UI-01、UI-04、ACT-06、ACT-10
13. `app/_components/list/BrandCards.tsx`｜`BrandCards({ brands, selectedId, onSelect })`｜`md` 以下才顯示的卡片列表:`Card interactive`、緞帶寫職業名;卡片內品牌名(最多兩行)、門檻 `Tag`、「縣市 · 加盟金 N」、總投資大字、過時小字｜沿用 `components/ui/Card.tsx`、設計圖 `.mcard`｜M-UI-06、M-ACT-08
14. `app/_components/list/EmptyResult.tsx`｜`EmptyResult({ onClear })`｜`theme.copy.empty.body` 加 `Button secondary`「清除篩選」;按了清掉職業、門檻和搜尋字｜沿用 `theme.copy.empty`｜ACT-03
15. `app/_components/filters/MobileFilterDialog.tsx`｜`MobileFilterDialog({ open, onClose, filter, onApply, countFor })`(`"use client"`)｜整頁(`fixed inset-0 z-50`)、`role="dialog" aria-modal="true"`、Tab 困在裡面、Esc 和 ✕ 關閉不套用;打開時草稿 = 目前條件;中間 `FilterPanel`(不放清除鈕);底部「清除」(清草稿)和主要按鈕「看 N 個結果」(N = `countFor(草稿)`,按了套用並關閉)｜沿用 `components/ui/useDialogFocus.ts`(`trap: true`)、`CloseIcon`;設計圖手機「篩選」頁｜M-ACT-08、M-ACT-09、STATE-02
16. 【難】`app/_components/brand/useBrandUrl.ts`｜`BRAND_PARAM`、`brandIdFrom(params, brands): string \| null`、`useBrandUrl(brands): { brand: Brand \| null; openBrand: (id: string) => void; closeBrand: () => void }`(`"use client"`)｜`brand` 參數的 id 在 `brands` 裡找得到才回;`openBrand` 用 `pushState` 加 `brand`(其他參數保留),記下「這次是自己推的」;面板已經開著再點別的品牌用 `replaceState` 換 id(不多記歷史);`closeBrand`:是自己推的、而且拿掉 `brand` 後的網址等於推之前的網址,才 `history.back()`,其他情況(直接打開分享網址、開著面板時改過篩選)都 `replaceState` 拿掉 `brand`;網址的 `brand` 變成沒有時(使用者按上一頁)清掉「自己推的」紀錄｜沿用作法 7 的網址寫法｜ACT-06、ACT-07、ERR-03、UNIT-05
17. `app/_components/brand/BrandDetail.tsx`、`contactLinks.ts`｜`BrandDetail({ brand })`、`telHref(phone)`、`mailtoHref(email)`｜詳細內容,照產品規劃「畫面資訊」詳細面板欄位:職業和門檻標籤、標題下一行「公司名 · 統一編號 N」(統編沒有就只放公司名)、總投資大字(`type-money`)、「轉生費用」五項金額(沒公開顯示「未公開」,每項下面附「官網原文:「…」」)、坪數(沒有不顯示)、「職業情報」門市數、總部地址、說明會(說明會有網址時連結加 `inline-flex min-h-11 items-center sm:min-h-8`)(有才顯示,加「(以官網為準)」)、「怎麼聯絡」主按鈕「前往官網加盟專區 ↗」和專線、LINE、email(有才顯示)、資料來源連結(`cx(TEXT_LINK_CLASS, "inline-flex min-h-11 items-center sm:min-h-8")`,照 `app/_components/shell/SiteFooter.tsx:9`)和抓取日期、免責聲明;過時品牌最上面顯示「資料可能過時(最後成功更新 YYYY-MM-DD)」,日期用 `source.fetchedAt`。外連 `target="_blank" rel="noopener noreferrer"`;`telHref` 先切掉 `#` 和「轉」之後的分機,再只留數字和開頭的 `+`;文字全部當純文字放進 JSX｜沿用 `buttonClass`、`Tag`、`Icon`、`formatMoney`、`formatArea`、`formatStoreCount`、`formatDate`、`theme.copy.about.disclaimer`、`app/_components/links.ts` 的 `TEXT_LINK_CLASS`｜UI-02、UI-03、UI-04、UNIT-04
18. `app/_components/brand/BrandPanel.tsx`、`useIsMobile.ts`｜`BrandPanel({ brand, onClose })`、`useIsMobile(): boolean`｜寬度 768px 以下用 `BottomSheet`(`snap` 從 `"full"` 開始,把手可切到 `"peek"`;`brand` 變成 null 時 `setSnap("full")`,下次打開又是 85%),以上用 `SidePanel`;標題是品牌名;內容 `BrandDetail`;`useIsMobile` 用 `useSyncExternalStore` 聽 `matchMedia("(max-width: 767px)")`,伺服器端回 false｜沿用 `components/ui/SidePanel.tsx`、`BottomSheet.tsx`;斷點同 Tailwind `md`(`docs/pitfalls.md` 手機分頁那列)｜ACT-06、M-ACT-08
19. `tests/unit/list-filters.test.ts`｜UNIT-01、UNIT-02、UNIT-05、UNIT-06、UNIT-07、ERR-04 第 1 步｜照測試項目｜沿用 `tests/unit/shell-nav.test.ts` 用相對路徑引用 `app/` 的寫法、`tests/unit/brand-builder.ts`｜同左
20. `tests/unit/brands-format.test.ts`、新增 `tests/unit/brand-contact.test.ts`｜UNIT-03、UNIT-04｜照測試項目｜沿用同檔寫法｜同左
23. `app/_components/list/ListScreen.tsx`｜`openBrand`、關面板的 effect｜記最後點開的品牌 id;`brand` 從有值變 null 時把焦點放到畫面上看得到的 `button[data-brand-id="<id>"]`(共用 `useDialogFocus` 只記第一次打開前的焦點,不改它)(改動審查後,使用者決定 2026-12-10)｜沿用 `components/ui/useDialogFocus.ts` 的還原時機｜ACT-12、ACT-06
24. `lib/brands/constants.ts`、`app/_components/brand/BrandDetail.tsx`、`app/_components/list/BrandCards.tsx`｜`META_SEPARATOR`、`FEE_ROWS`｜分隔符搬到品牌領域常數檔;費用列順序改用 `FEE_KEYS`(改動審查後,使用者決定 2026-12-10)｜沿用 `lib/brands/constants.ts` 的 `FEE_KEYS`、`STORE_TEXT.separator`｜UI-02、M-UI-06
21b. `tests/e2e/shell.spec.ts`｜UI-02 外框分頁那條｜第 250 行 `name: "清單"` 改成 `name: theme.copy.list.heading`(檔頭已引入 `theme`)｜沿用同檔寫法｜REG-01
21. `tests/e2e/list.spec.ts`｜UI-01～UI-07、ACT-01～ACT-11、ERR-01～ERR-04、STATE-01、STATE-02、M- 開頭的各條｜照測試項目｜沿用 `tests/e2e/shell.spec.ts` 的 `focusedNow`、`contrastOf` 寫法和 `tests/e2e/a11y.ts`｜同左
22. 文件｜新增 `app/_components/filters/README.md`、`list/README.md`、`brand/README.md`;改 `app/README.md`、`lib/brands/README.md`、`theme/README.md`、`tests/README.md`、`data/README.md`(範例資料多了哪些欄位);`docs/tech-v1.md` 共用接口補 `formatStoreCount`、`formatArea`、`useFilterUrl`、`useBrandUrl`、`fillCopy`;`docs/tech-v1.md`「工作拆分」T-009 那列補「面板加『在新頁開啟』連到 `/brands/<id>`」(使用者決定 2026-12-10);`docs/architecture.md` 不改(沒有新層)｜照 `~/code/ai-config/skills/task/references/coding-rules.md`「資料夾的 README」｜—

## 範圍對照

- AC-1 → 作法 4、7、8、10;AC-2 → 4、7、9;AC-3 → 4;AC-4 → 8、14;AC-5 → 1、10、11、12;AC-6 → 12、16、18;AC-7 → 16;AC-8 → 2、17;AC-9 → 12、13、17;AC-10 → 11、13、15、18;AC-11 → 9;AC-12 → 8、11、12、15、16、18。
- 會不會改到需求以外的行為:會改到兩處,都避不開。① 範例資料改了兩個品牌的欄位:e2e 和單元測試都用這份,既有測試只數品牌數(11)和驗格式,不受影響(REG-03)。② `/list/` 原本的佔位頁換掉:外框測試 `tests/e2e/shell.spec.ts` 有點「清單」分頁的測試,會走到新頁面(REG-01)。

## 影響範圍

- 工具查到的:專案沒設 `impact.tool`,用搜尋代替。`lib/brands/format.ts`、`constants.ts` 只新增匯出,既有函式不改;`theme/types.ts` 的 `ThemeCopy` 加三組欄位,唯一的實作是 `theme/default/copy.ts`,讀它的是 `tests/unit/theme.test.ts` UNIT-02(要求每個值都是非空字串);`data/fixtures/brands.sample.json` 被 `tests/unit/brands-schema.test.ts`、`tests/unit/load-brands.test.ts`(數品牌數 11)、`playwright.config.ts`(e2e 打包)讀;`app/list/page.tsx` 被 `app/_components/links.ts` 的 `ROUTES.list` 和 `tests/e2e/shell.spec.ts` 連到。
- 人工補的:潛規則表「用字串拼樣式 class」→ 職業色、門檻色一律用 `theme.assets` 的 `colorVar`／`edgeVar` 放進 `style`,不拼 class 名;「手機底部分頁 `pb-16`」→ 手機篩選整頁和底部面板是 `fixed`,蓋在分頁上面(z-50／z-40 大於分頁的 z-20),不動 `pb-16`;「同一串 class 兩種顯示方式」→ 表格和卡片各自寫 `hidden md:block`／`md:hidden`,不放進共用常數;「打包讀哪份品牌資料」→ e2e 用範例資料,本機看畫面要設 `BRANDS_FILE`;「3100 埠」→ 跑 e2e 前先 `lsof -i :3100`。T-008 地圖頁之後會直接用 `FilterPanel`、`MobileFilterDialog`、`useFilterUrl`、`BrandPanel`、`useBrandUrl`,這幾個的參數寫進各資料夾 README。

## 作法選擇

- 選了(使用者定案 2026-12-10):
  - 網址篩選:用 Next 的 `useSearchParams`,外面包 `Suspense`,等待畫面(`fallback`)放同一個清單元件、傳「沒篩選」;改篩選用 `window.history.replaceState` 改網址(Next 會同步 `useSearchParams`,不重新載入、不連網路)。
  - 上一頁:開面板用 `pushState`(上一頁先關面板),關面板、改篩選、改搜尋用 `replaceState`。
  - 手機面板:`BottomSheet` 打開時 `snap="full"`(85%)。
- 沒選:
  - 自己讀 `window.location`、自己聽 `popstate`:畫面一樣,但要多寫一段同步網址的程式,地圖頁還得照抄。
  - 篩選和面板都不記歷史:手機按返回鍵會直接離開清單頁,開著的面板跟著不見。
  - 每次篩選都記歷史:要按很多次上一頁才離得開清單頁。
  - 手機面板先拉 40%:清單點進來就是要看細節,多拉一次才看得到費用和聯絡按鈕。
- 另外定案:單上「待問」改成答案(品牌比較這張不做);範例資料 `data/fixtures/brands.sample.json` 補欄位(使用者同意 2026-12-10)。

## 階段紀錄

- S1 開工:從 `dev`(268a04a)切 `feat/T-007-list`(`--no-track`);檔位陪跑(使用者指定);單從個人單資料夾讀得到、plan 寫得進專案 `plan/`;依賴 T-004 已 `done`。
- S2 釐清:大改動、陪跑;三個作法照建議定案(useSearchParams + Suspense、開面板記歷史、手機面板 85%);單上待問改成答案、範例資料補欄位,使用者都同意。
- S3 plan:篩選、清單、面板分三個模組放 `app/_components/`,打包時是完整清單、進瀏覽器才照網址篩;測試分介面、狀態、行為、異常、單元、迴歸六類。plan 審查修正後可做,使用者決定全部照建議改(職業 10 個全列、技術設計 T-009 列補「在新頁開啟」),2026-12-10 確認。
- S5 驗證:完整驗證全勾(全套 e2e 61 條、單元 48 條、漏洞 0;驗證版本 tree:d43fa27aea7b);截圖時修了電腦表格擠成兩行、手機搜尋框太窄。驗收把關 11 條 ✅、AC-12 ⚠️(原生下拉選單的方向鍵,測試瀏覽器和瀏覽器面板都操作不到,等使用者手動試)。
- S6 審查:三份改動審查,🔴 一項實測屬實已修(ACT-12),其餘照使用者決定處理,見 `plan/T-007-review.md`。
- S7 送出:使用者同意 commit、推上去並開 PR 到 dev(2026-12-10);AC-12 排序用方向鍵換值,使用者手動確認有重排。
- S7 送出後:PR #7 的 CI 上 ACT-11 逾時。原因是測試的「重設」步驟只等網址變回來,畫面計數還停在「2」就開始量,點下去畫面不會再變,測試等不到。改成等畫面計數回到 11 才量(門檻不變);本機連跑 10 次通過,全套 e2e 連跑兩輪 122 條通過。
- S4 實作:主對話做第 9 步試做和第 16 步(`useBrandUrl`),其餘由 sonnet 照實作清單做;停下來問 2 次(範例 LINE 網址撞既有測試、ACT-10 原生選單按方向鍵不換值),自己決定 0 次,升級 0 次。快速檢查:`npm run check` 全過(單元 48 條、漏洞 0),`npx playwright test` 60 條全過。

## 實作中補的決定

- 第 3 步:範例資料的 LINE 網址改成 `https://line.pearl-lab.example.com/`(原本寫 `line.me`)。原因:既有 `tests/unit/brands-schema.test.ts` ACT-09 要求範例檔所有網址都是 `example.com` 網域(虛構資料不放真實網域);UI-03 預期跟著改。實作停下來問,主對話決定。
- ACT-10 第 2 步:原本按 ArrowDown 換排序;本機無頭 Chromium 對原生下拉選單按方向鍵不會換值(空白頁單獨放一個 `<select>` 也一樣,不是產品程式的問題),改成確認 Tab 能到選單、聚焦後用 `selectOption` 選。原生選單的鍵盤操作由瀏覽器負責。實作停下來問,主對話決定。

- 完整驗證截圖時發現:1280 寬的電腦畫面,表格七欄擠在一起,「未公開」「150–250 萬」「總部縣市」被拆成兩行;手機的搜尋框被排序和篩選按鈕擠到只剩幾個字寬。改成:表格金額、縣市、標籤、表頭不折行,格子左右間距 12px 改 8px,品牌名最寬 224px 改 192px(UI-01 判斷同步改成 192px);手機搜尋框獨占一行。主對話決定(畫面問題,不改需求)。

## 修改檔案

正式改動:

- [修改] `lib/brands/constants.ts` — 搜尋上限、門市數和坪數文字、預設排序
- [修改] `lib/brands/format.ts` — `formatStoreCount`、`formatArea`
- [修改] `theme/types.ts`、`theme/default/copy.ts` — 篩選、清單、品牌面板的文字
- [新增] `app/_components/fillCopy.ts` — 文案填值
- [新增] `app/_components/filters/filterParams.ts` — 網址參數 ↔ 篩選條件、切換、計數
- [新增] `app/_components/filters/useFilterUrl.ts` — 篩選條件跟網址同步
- [新增] `app/_components/filters/FilterPanel.tsx` — 職業、門檻篩選按鈕和計數
- [新增] `app/_components/filters/MobileFilterDialog.tsx` — 手機篩選整頁
- [新增] `app/_components/filters/README.md`
- [新增] `app/_components/list/ListView.tsx` — 打包時沒篩選、進瀏覽器照網址
- [新增] `app/_components/list/ListScreen.tsx` — 清單頁畫面
- [新增] `app/_components/list/ListToolbar.tsx` — 搜尋、排序、手機篩選按鈕
- [新增] `app/_components/list/BrandTable.tsx` — 電腦表格
- [新增] `app/_components/list/BrandCards.tsx` — 手機卡片
- [新增] `app/_components/list/EmptyResult.tsx` — 空結果
- [新增] `app/_components/list/README.md`
- [新增] `app/_components/brand/useBrandUrl.ts` — 面板開關跟網址同步
- [新增] `app/_components/brand/BrandDetail.tsx` — 詳細內容
- [新增] `app/_components/brand/contactLinks.ts` — `tel:`、`mailto:`
- [新增] `app/_components/brand/BrandPanel.tsx` — 電腦側邊、手機底部面板
- [新增] `app/_components/brand/useIsMobile.ts` — 768px 以下判斷
- [新增] `app/_components/brand/README.md`
- [修改] `app/list/page.tsx` — 佔位頁換成清單頁

分支帶著、不是這張寫的(dev 上還沒推的 commit 268a04a「單和許願卡搬到個人資料夾」,使用者決定保留 2026-12-10):

- [帶著] `tickets.base`、`wishes.base`、`wishes/W-001.md`、`wishes/W-002.md`、`wishes/W-003.md`、`wishes/W-004.md`、`wishes/W-005.md`、`wishes/W-006.md` — 刪除(搬到個人單資料夾)

測試、文件、資料:

- [修改] `data/fixtures/brands.sample.json` — pearl-lab 補統編、LINE、保證金、裝潢設備;donshan-duck 拿掉電話和 email
- [新增] `tests/unit/list-filters.test.ts`、`tests/unit/brand-contact.test.ts`、`tests/e2e/list.spec.ts`
- [修改] `tests/unit/brands-format.test.ts`
- [修改] `tests/e2e/shell.spec.ts` — 第 250 行找大標題改成 `theme.copy.list.heading`(清單頁大標題換成「品牌清單」)
- [修改] `docs/architecture.md` — 補共用畫面小工具和 hook 的位置、網址參數分工、搜尋字的例外(改動審查後,使用者決定 2026-12-10)
- [修改] `app/README.md`、`lib/brands/README.md`、`theme/README.md`、`tests/README.md`、`data/README.md`、`docs/tech-v1.md`
- [修改] `plan/T-007-plan.md`、`plan/T-007-review.md`

## 測試項目

共用前置:e2e 用範例資料 `data/fixtures/brands.sample.json`(11 個品牌,已含作法 3 的修改)打包後的靜態檔;電腦 1280×800,手機 `MOBILE`(375×812,`tests/e2e/a11y.ts`)。單元測試的品牌用 `tests/unit/brand-builder.ts` 的 `makeBrand`。

### 介面(UI)

- [x] **UI-01** 電腦清單表格與預設排序(需求 3、規格:預設排序)— 自動 — ✅ 表頭七欄、預設順序、計數「符合 11 / 全部 11 個品牌」、guava-lab 名稱換行且 ≤ 192px、沒有橫向捲動(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:UI-01 表頭陣列 deep equality 不符(佔位頁沒有表格)
  - 前置:電腦尺寸打開 `/list/`
  - 預期:表頭依序「品牌、轉生職業、資金門檻、加盟金、總投資、門市數、總部縣市」;11 列;品牌順序 guava-lab、mold-eggcake、teatime-pearl、fried-knights、dawn-breakfast、pearl-lab、allday-mart、pourover-bard、auto-laundry、burger-temple、donshan-duck;顯示「符合 11 / 全部 11 個品牌」;排序選單值是「總投資 低→高」
  - 判斷:表頭文字陣列完全相等;每列 `data-brand-id` 陣列完全相等;計數文字完全相等;guava-lab 品牌名按鈕寬度 ≤ 192px 而且高度 > 1 倍計算後的 `line-height`(有換行);`document.documentElement.scrollWidth - innerWidth` ≤ 0
  - 佐證:Playwright 輸出、截圖
- [x] **UI-02** 面板金額、原文、未公開與不顯示的列(AC-8)— 自動 — ✅ pearl-lab 金額、原文、統編、坪數、說明會;donshan-duck 未公開、只有公司名、沒有坪數和說明會(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:UI-02 面板 toBeVisible 失敗
  - 前置:電腦打開 `/list/?brand=pearl-lab`,再打開 `/list/?brand=donshan-duck`
  - 預期:pearl-lab:總投資「80–120 萬」且有「官網原文:「總投資 80–120 萬」」;保證金「10 萬」;權利金「未公開」;裝潢設備「未公開」且有「官網原文:「裝潢設備 洽詢」」;坪數「10–20 坪」;標題下一行 `[data-company]` 是「範例珍奶實驗室股份有限公司 · 統一編號 12345678」;門市數「直營 5／加盟 40」;說明會「2027-01-15 臺北市範例會議中心(以官網為準)」。donshan-duck:總投資「未公開」、有「官網原文:「洽詢」」;`[data-company]` 是「範例東山滷炸本舖股份有限公司」(沒有統一編號);沒有坪數、說明會這兩列
  - 判斷:面板內各列以 `data-field` 找值,文字完全相等;不顯示的列 `toHaveCount(0)`;donshan-duck 的 `[data-company]` 文字等於範例資料的 `company.name`、`not.toContainText("統一編號")`
  - 佐證:Playwright 輸出、截圖
- [x] **UI-03** 面板的聯絡方式和連結(需求 7、規格:安全)— 自動 — ✅ 主按鈕、tel:0200000000、LINE、mailto、資料來源連結 href 正確,外連都有 noopener noreferrer;donshan-duck 沒有專線和 email(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:UI-03 面板 toBeVisible 失敗
  - 前置:同 UI-02
  - 預期:pearl-lab 主按鈕文字「前往官網加盟專區 ↗」、`href` = `https://pearl-lab.example.com/franchise`;專線 `href` = `tel:0200000000`、文字「加盟專線 02-0000-0000」;LINE `href` = `https://line.pearl-lab.example.com/`;email `href` = `mailto:franchise@pearl-lab.example.com`;資料來源連結 `href` = `https://pearl-lab.example.com/franchise`、抓取日期「2026-12-09」;免責聲明原文出現。donshan-duck 沒有專線、LINE、email 三個連結
  - 判斷:`href` 完全相等;面板內每個 `target="_blank"` 的連結 `rel` 都含 `noopener` 和 `noreferrer`;donshan-duck 三個連結 `toHaveCount(0)`
  - 佐證:Playwright 輸出
- [x] **UI-04** 過時品牌在清單和面板都看得到(AC-9)— 自動 — ✅ dawn-breakfast 列和卡片有「資料可能過時」,面板「資料可能過時(最後成功更新 2026-11-13)」,其他列沒有;截圖見 T-007-畫面/2-電腦詳細面板.png(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:UI-04 toHaveText 失敗
  - 前置:電腦打開 `/list/`;再打開 `/list/?brand=dawn-breakfast`
  - 預期:dawn-breakfast 那列有「資料可能過時」;其他 10 列沒有;面板有「資料可能過時(最後成功更新 2026-11-13)」;手機尺寸的 dawn-breakfast 卡片也有「資料可能過時」
  - 判斷:文字完全相等;其他列 `toHaveCount(0)`
  - 佐證:Playwright 輸出、截圖
- [x] **UI-05** 關掉 JavaScript 看得到完整清單(AC-11、需求 5)— 自動 — ✅ 關 JavaScript 打開 `?industry=drink` 仍是 11 列、計數 11 / 11(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:UI-05 toHaveLength 失敗(0 列)
  - 前置:Playwright 新開 `javaScriptEnabled: false` 的瀏覽器環境
  - 資料:打開 `/list/?industry=drink`
  - 預期:表格 11 列(網址篩選沒套用),11 個品牌名都在;計數「符合 11 / 全部 11 個品牌」
  - 判斷:列數等於 11;名稱陣列包含範例資料全部 11 個名稱
  - 佐證:Playwright 輸出、截圖
- [x] **M-UI-06** 手機卡片欄位、長名字、不破版(AC-10、規格:顯示)— 自動 — ✅ 手機 11 張卡片、表格隱藏、pearl-lab 卡片文字正確、guava-lab 名稱兩行內、沒有橫向捲動;截圖見 T-007-畫面/3-手機.png(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:M-UI-06 卡片 toHaveCount 失敗
  - 前置:手機尺寸打開 `/list/`
  - 預期:表格看不到;11 張卡片;pearl-lab 卡片有「珍奶鍊金術師」緞帶、「要動到存款」標籤、「臺北市 · 加盟金 15 萬」、總投資「80–120 萬」;guava-lab 的品牌名最多兩行;頁面沒有橫向捲動
  - 判斷:表格 `toBeHidden`;卡片數 11;文字完全相等;guava-lab 品牌名元素高度 ≤ 2 × 計算後的 `line-height` + 1px;`document.documentElement.scrollWidth - innerWidth` ≤ 0
  - 佐證:Playwright 輸出、截圖
- [x] **UI-07** 手機觸控大小、焦點框、文字對比(規格:體驗;設計規範)— 自動 — ✅ 手機可按元素都 ≥ 44px(面板量測前等進場動畫跑完)、焦點框 ≥ 2px、表頭、過時、未公開文字對比 ≥ 4.5(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:UI-07 逾時(找不到篩選按鈕)
  - 前置:手機尺寸打開 `/list/`,打開篩選整頁和 pearl-lab 面板各量一次;電腦尺寸量表頭和過時小字
  - 預期:篩選按鈕、搜尋框、排序選單、「篩選」按鈕、卡片、面板裡的按鈕和連結高度都 ≥ 44px;鍵盤焦點框 ≥ 2px;表頭文字、「資料可能過時」、「未公開」文字對底色對比 ≥ 4.5
  - 判斷:`boundingBox().height >= MIN_TOUCH_PX`;`outlineWidth >= MIN_FOCUS_OUTLINE_PX`;`contrastRatio >= AA_NORMAL`
  - 佐證:Playwright 輸出
- [x] **UI-08** 跟設計圖並排(上游:有畫面的單)— 手動 — ✅ 對照圖 `side-session-notes/.../T-007-畫面/1-電腦清單.png`、`2-電腦詳細面板.png`、`3-手機.png`;區塊位置和順序跟設計圖一致(左篩選、右表格、右側面板、卡片緞帶、篩選整頁底部按鈕)。不同處:職業 10 個全列(使用者決定,不收成「＋4」);面板標題在標籤上方、面板蓋住頂欄(沿用 T-004 的 `SidePanel`);手機「篩選」按鈕在搜尋和排序那一列,不在頂欄(頂欄是共用外框,這張不改)(佐證:截圖;來源:範例資料)
  - 前置:`BRANDS_FILE=data/fixtures/brands.sample.json` 打包後開清單頁
  - 預期:清單頁、詳細面板、手機清單、手機篩選四張截圖跟 `design/mockups/v1-visual.html` 對應頁拼成對照圖;版面結構一致(左篩選、右表格、右側面板、手機卡片緞帶、篩選整頁底部按鈕)
  - 判斷:每張的區塊位置和順序跟設計圖相同;不一致的地方逐條列出原因
  - 佐證:對照圖

### 狀態(STATE)

- [x] **STATE-01** 面板開著時改篩選(需求 6)— 自動 — ✅ 面板開著選「炸物狂戰士」,面板仍開、網址兩參數都在、只剩 fried-knights;Esc 後網址 `?industry=fried`(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:STATE-01 逾時(找不到品牌名按鈕)
  - 前置:電腦打開 `/list/`,點 pearl-lab 品牌名按鈕(面板由點擊打開,會記一筆歷史)
  - 步驟:1. 按「炸物狂戰士」篩選按鈕 2. 按 Esc
  - 預期:1. 面板還開著、標題「珍奶實驗室」;網址同時有 `industry=fried` 和 `brand=pearl-lab`;表格只剩 fried-knights 2. 面板關掉;網址是 `/list/?industry=fried`(篩選沒被還原)
  - 判斷:面板 `toBeVisible`;`URLSearchParams` 的值完全相等;列的 id 陣列 `["fried-knights"]`;步驟 2 的 `search` 完全等於 `?industry=fried`
  - 佐證:Playwright 輸出
- [x] **STATE-02** 手機篩選整頁:不套用就關、再打開(需求 4)— 自動 — ✅ 不套用就關,卡片仍 2 張、網址不變;再打開草稿回到目前條件(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:STATE-02 逾時
  - 前置:手機打開 `/list/?industry=drink`
  - 步驟:1. 按「篩選」 2. 按「炸物狂戰士」 3. 按 ✕ 4. 再按「篩選」
  - 預期:步驟 3 後卡片還是 2 張、網址還是 `industry=drink`;步驟 4 打開時「珍奶鍊金術師」是選取、「炸物狂戰士」沒選取
  - 判斷:卡片數 2;`aria-pressed` 分別是 `"true"`、`"false"`
  - 佐證:Playwright 輸出

### 行為(ACT)

- [x] **ACT-01** 選「飲料」「遣散費就夠」(AC-1)— 自動 — ✅ 選飲料和遣散費就夠後只剩 teatime-pearl、計數 1 / 11、網址 `industry=drink&tier=severance`;截圖見 T-007-畫面/3-手機.png「改後:篩選後」(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-01 逾時(找不到篩選按鈕)
  - 前置:電腦打開 `/list/`
  - 步驟:1. 按「珍奶鍊金術師」 2. 按「遣散費就夠」
  - 預期:1. 只剩 teatime-pearl 2. 計數「符合 1 / 全部 11 個品牌」 3. 網址 `?industry=drink&tier=severance` 4. 兩個按鈕 `aria-pressed="true"`
  - 判斷:列的 id 陣列 `["teatime-pearl"]`;文字完全相等;`URLSearchParams` 的 `industry`、`tier` 完全相等
  - 佐證:Playwright 輸出、截圖
- [x] **ACT-02** 分享網址開新分頁(AC-2)— 自動 — ✅ 新分頁打開同網址結果相同(與 ACT-01 同一條測試)(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-01／ACT-02 逾時
  - 前置:ACT-01 結束後的網址
  - 步驟:1. 同一個瀏覽器環境開新分頁打開這個網址
  - 預期:列的 id `["teatime-pearl"]`;計數「符合 1 / 全部 11 個品牌」;兩個按鈕是選取
  - 判斷:同 ACT-01
  - 佐證:Playwright 輸出
- [x] **ACT-03** 篩到沒結果再清除(AC-4)— 自動 — ✅ `industry=fruit&tier=richDad` 顯示空結果文字和清除按鈕,清除後 11 列、網址沒有參數(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-03 toContainText 失敗
  - 前置:電腦打開 `/list/?industry=fruit&tier=richDad`
  - 步驟:1. 看畫面 2. 按「清除篩選」
  - 預期:1. 表格不見,出現「這個條件下連一間店都沒有。你可能是開拓者,或條件太嚴格了。」和「清除篩選」;計數「符合 0 / 全部 11 個品牌」 2. 回到 11 列,網址 `search` 是空字串,所有篩選按鈕沒選取
  - 判斷:文字完全相等;列數 11;`new URL(page.url()).search === ""`
  - 佐證:Playwright 輸出、截圖
- [x] **ACT-04** 四種排序(AC-5、需求 3)— 自動 — ✅ 四種排序的 id 陣列都符合預期,未公開排最後(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-04 逾時(找不到排序選單)
  - 前置:電腦打開 `/list/`
  - 步驟:排序選單依序選「加盟金 低→高」「門市數 多→少」「資料日期 新→舊」「總投資 低→高」
  - 預期:加盟金:fried-knights、pearl-lab,其餘 9 個照 id 字母順序(allday-mart、auto-laundry、burger-temple、dawn-breakfast、donshan-duck、guava-lab、mold-eggcake、pourover-bard、teatime-pearl);門市數:auto-laundry、pearl-lab、allday-mart、burger-temple、fried-knights、dawn-breakfast、teatime-pearl、donshan-duck、pourover-bard、guava-lab、mold-eggcake;資料日期:guava-lab、donshan-duck、mold-eggcake、allday-mart、burger-temple、fried-knights、auto-laundry、teatime-pearl、pearl-lab、pourover-bard、dawn-breakfast;總投資:同 UI-01(donshan-duck 未公開排最後)
  - 判斷:每次的 id 陣列完全相等
  - 佐證:Playwright 輸出
- [x] **ACT-05** 搜尋「珍奶」(AC-5)— 自動 — ✅ 搜尋「珍奶」剩 teatime-pearl、pearl-lab,網址 `q=珍奶`,計數 2 / 11(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-05 逾時(找不到搜尋框)
  - 前置:電腦打開 `/list/`
  - 步驟:1. 搜尋框輸入「珍奶」
  - 預期:只剩 teatime-pearl、pearl-lab(依總投資);網址 `q=珍奶`;計數「符合 2 / 全部 11 個品牌」
  - 判斷:id 陣列完全相等;每個品牌名都含「珍奶」;`URLSearchParams.get("q") === "珍奶"`
  - 佐證:Playwright 輸出
- [x] **ACT-06** 點一列開面板、Esc 關閉、焦點回到那一列(AC-6)— 自動 — ✅ 點縣市格開面板、焦點在標題、網址 `brand=pearl-lab`、列 data-selected;Esc 後面板關、網址沒有 brand、焦點回到品牌名按鈕(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-06 逾時
  - 前置:電腦打開 `/list/`
  - 步驟:1. 點 pearl-lab 那一列的總部縣市欄 2. 按 Esc
  - 預期:1. 面板出現、標題「珍奶實驗室」、焦點在標題;網址 `brand=pearl-lab`;那一列有選取樣式(`data-selected="true"`) 2. 面板不見;網址沒有 `brand`;焦點在 pearl-lab 那一列的品牌名按鈕
  - 判斷:`getByRole("dialog")` 可見／`toHaveCount(0)`;`URLSearchParams.has("brand")`;`document.activeElement` 的 `data-brand-id` 等於 `pearl-lab`
  - 佐證:Playwright 輸出、截圖
- [x] **ACT-07** 面板開著按上一頁(作法選擇:開面板記歷史)— 自動 — ✅ 按上一頁面板關、網址回 `?industry=drink`;開 teatime-pearl 再按 ✕ 回同一網址(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-07 逾時
  - 前置:電腦打開 `/list/?industry=drink`,點 pearl-lab 品牌名按鈕
  - 步驟:1. `page.goBack()` 2. 點 teatime-pearl 品牌名按鈕,再按 ✕
  - 預期:1. 面板關掉、網址是 `/list/?industry=drink`、還在清單頁 2. 面板關掉、網址回到 `/list/?industry=drink`
  - 判斷:`pathname === "/list/"`;`search` 完全相等;dialog `toHaveCount(0)`
  - 佐證:Playwright 輸出
- [x] **ACT-12** 面板開著換品牌,關閉後焦點回到最後點的那一列(AC-6;改動審查補)— 自動 — ✅ 開 pearl-lab 再開 fried-knights,Esc 後焦點在 fried-knights(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:修正前:`Expected: "fried-knights" Received: "pearl-lab"`
  - 前置:電腦打開 `/list/`
  - 步驟:1. 點 pearl-lab 品牌名按鈕 2. 面板不關,點 fried-knights 品牌名按鈕 3. 按 Esc
  - 預期:2. 面板標題「炸雞騎士團」、網址 `brand=fried-knights` 3. 面板關掉、網址沒有 `brand`、焦點在 fried-knights 的品牌名按鈕
  - 判斷:dialog `toHaveCount(0)`;`URLSearchParams.has("brand") === false`;焦點元素 `data-brand-id === "fried-knights"`
  - 佐證:Playwright 輸出
- [x] **M-ACT-08** 手機整條路:篩選 → 看品牌 → 官網(AC-10)— 自動 — ✅ 手機篩選整頁、「看 2 個結果」不即時套用、套用後 2 張卡片和「篩選 1」、面板 data-snap=full、官網按鈕捲到後可見並開出新分頁、關閉焦點回卡片;截圖見 T-007-畫面/3-手機.png(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:M-ACT-08 逾時
  - 前置:手機打開 `/list/`
  - 步驟:1. 按「篩選」 2. 按「珍奶鍊金術師」 3. 看底部按鈕 4. 按「看 2 個結果」 5. 點 pearl-lab 卡片 6. 看面板 7. 按 ✕
  - 預期:1. 整頁篩選出現(`role="dialog"`,寬高等於視窗) 3. 底部按鈕「看 2 個結果」,背後清單還是 11 張(沒有即時套用) 4. 篩選關掉、2 張卡片、網址 `industry=drink`;「篩選」按鈕顯示「篩選 1」 5～6. 底部面板 `data-snap="full"`、標題「珍奶實驗室」、「前往官網加盟專區 ↗」連結先 `scrollIntoViewIfNeeded()` 後在視窗內,點了開出新分頁、網址是 `https://pearl-lab.example.com/franchise`(新分頁的請求在測試裡攔截,不打外網) 7. 面板關掉、焦點回到 pearl-lab 卡片
  - 判斷:dialog 的 `boundingBox` 寬高等於 `MOBILE`;文字完全相等;卡片數;`data-snap` 值;連結 `toBeInViewport()`;`context.waitForEvent("page")` 拿到的新分頁網址完全相等;焦點元素 `data-brand-id`
  - 佐證:Playwright 輸出、截圖
- [x] **M-ACT-09** 手機篩選整頁的「清除」(需求 4)— 自動 — ✅ 「清除」後全部沒選、「看 11 個結果」、套用後 11 張、網址沒有參數(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:M-ACT-09 逾時
  - 前置:手機打開 `/list/?industry=drink&tier=severance`
  - 步驟:1. 按「篩選」 2. 按「清除」 3. 看底部按鈕 4. 按「看 11 個結果」
  - 預期:2. 全部按鈕沒選取 3. 「看 11 個結果」 4. 11 張卡片、網址 `search` 是空字串
  - 判斷:`aria-pressed` 都是 `"false"`;文字完全相等;卡片數 11
  - 佐證:Playwright 輸出
- [x] **ACT-10** 只用鍵盤(AC-12)— 自動 — ✅ 只用鍵盤:Space 選職業、Tab 到排序選單後選加盟金、Enter 開面板、Esc 焦點回列、Shift+Tab 到清除篩選;焦點框都 ≥ 2px。第 2 步改用 selectOption(見「實作中補的決定」)(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-10「按 30 次 Tab 還沒找到目標」
  - 前置:電腦打開 `/list/`
  - 步驟:1. 用 Tab 移到「珍奶鍊金術師」按 Space 2. Tab 移到排序選單(焦點在選單上),選「加盟金 低→高」 3. Tab 移到第一列的品牌名按鈕按 Enter 4. 按 Esc 5. 用 Shift+Tab 往回移到側欄的「清除篩選」按 Enter
  - 預期:1. 按鈕 `aria-pressed="true"`,只剩 2 列 2. 排序變「加盟金 低→高」,順序 pearl-lab、teatime-pearl 3. 面板打開、焦點在標題 4. 面板關閉、焦點回到那個品牌名按鈕 5. 回到 11 列;每一步的焦點元素 `outlineWidth` ≥ 2px
  - 判斷:同上各值;Tab／Shift+Tab 最多按 `MAX_TAB_PRESSES`(30)次要找到目標
  - 佐證:Playwright 輸出
- [x] **ACT-11** 篩選 100 毫秒內更新(規格:體驗)— 自動 — ✅ 篩選更新 11.1 毫秒(< 100)(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ACT-11「找不到計數或按鈕」
  - 前置:電腦打開 `/list/`
  - 步驟:在同一個 `page.evaluate` 裡:先掛 `MutationObserver` 看側欄計數,記 `performance.now()`,呼叫「珍奶鍊金術師」按鈕的 `click()`,等計數文字變成「符合 2 / 全部 11 個品牌」再記一次,回傳差值
  - 預期:兩次相差 < 100 毫秒
  - 判斷:`elapsed < 100`
  - 佐證:Playwright 輸出(印出毫秒數)

### 異常與邊界(ERR)

- [x] **ERR-01** 網址參數亂填(AC-3、規格:錯誤)— 自動 — ✅ `industry=abc&tier=xyz` 11 列、無頁面錯誤;`industry=drink,abc,drink&tier=,` 只選珍奶鍊金術師、2 列(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ERR-01 toHaveLength 失敗
  - 前置:電腦
  - 資料:`/list/?industry=abc&tier=xyz`;`/list/?industry=drink,abc,drink&tier=,`
  - 預期:第一個:11 列、所有按鈕沒選取、沒有頁面錯誤;第二個:只有「珍奶鍊金術師」選取、2 列
  - 判斷:列數;`aria-pressed`;`page.on("pageerror")` 收集到的錯誤數 0、`console` 的 error 數 0
  - 佐證:Playwright 輸出
- [x] **ERR-02** 搜尋字前後空白、超過 30 字(規格:輸入)— 自動 — ✅ 「  珍奶  」→ 2 列、`q=珍奶`;31 個字的 q 截成 30 字、0 列、空結果;maxlength=30(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ERR-02 逾時
  - 前置:電腦
  - 資料:輸入「  珍奶  」;網址 `/list/?q=` 加 31 個「珍」
  - 預期:第一個:2 列、網址 `q=珍奶`;第二個:搜尋框的值是 30 個「珍」、0 列、出現空結果文字;搜尋框 `maxLength` 是 30
  - 判斷:`URLSearchParams.get("q") === "珍奶"`;`inputValue().length === 30`;`getAttribute("maxlength") === "30"`
  - 佐證:Playwright 輸出
- [x] **ERR-03** `?brand=` 指到不存在的品牌(AC-7、規格:錯誤)— 自動 — ✅ `brand=不存在`、`brand=` 不開面板、無錯誤;`brand=pearl-lab` 直接打開,✕ 後網址沒有 brand、仍在 /list/(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:ERR-03 toBeVisible 失敗
  - 前置:電腦
  - 資料:`/list/?brand=不存在`、`/list/?brand=`、`/list/?brand=pearl-lab`
  - 預期:前兩個不開面板、沒有頁面錯誤;第三個直接打開 pearl-lab 面板,按 ✕ 後網址沒有 `brand`、還在 `/list/`
  - 判斷:dialog `toHaveCount(0)`／`toBeVisible`;錯誤數 0;`pathname === "/list/"`
  - 佐證:Playwright 輸出
- [x] **ERR-04** 外部文字不當 HTML、只收 https(規格:安全)— 自動 — ✅ 公司名放 `<img src=x onerror=alert(1)>` 輸出成 `&lt;img…&gt;`、沒有 `<img src=x`;`javascript:` 網址被格式驗證擋下(既有 brands-schema ERR-01)(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:實作前 `Cannot find module …/brand/BrandDetail`;改動審查後改測公司名
  - 前置:單元測試;用 `makeBrand` 造 `name: "<img src=x onerror=alert(1)>"` 的品牌,另造 `franchiseUrl: "javascript:alert(1)"` 的品牌
  - 步驟:1. 以 `react-dom/server` 的 `renderToStaticMarkup` 畫 `BrandDetail` 2. `parseBrandsFile` 驗第二個品牌
  - 預期:1. 輸出裡是 `&lt;img src=x onerror=alert(1)&gt;`,沒有 `<img src=x` 2. 回 `status: "error"`,訊息含「只收 https 網址」
  - 判斷:字串 `toContain`／`not.toContain`;`status` 完全相等
  - 佐證:Vitest 輸出

### 單元(UNIT)

- [x] **UNIT-01** `filterFromSearchParams`(AC-1、AC-3)— 自動 — ✅ 網址參數轉條件:合法、亂填、重複、空值、31 字截 30(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:`Cannot find module …/brand/BrandDetail`(整檔載入失敗)
  - 資料:`industry=fried,drink&tier=savings&q=  珍奶  `;`industry=abc&tier=xyz`;`industry=drink,abc,drink`;`tier=`;`q=` 加 31 個「珍」;沒有參數
  - 預期:`{ industries: ["drink","fried"], tiers: ["savings"], query: "珍奶" }`;`EMPTY_FILTER`;`industries: ["drink"]`;`tiers: []`;`query` 是 30 個「珍」;`EMPTY_FILTER`
  - 判斷:`toEqual`
- [x] **UNIT-07** `toggleIndustry`、`toggleTier`、`countActiveFilters`(需求 1)— 自動 — ✅ 切換職業、門檻依常數順序,已選數量 3(搜尋字不算)(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:同上
  - 資料:`EMPTY_FILTER` 切 `drink`;`{ industries: ["drink","fried"] }` 切 `drink`;`{ tiers: ["savings"] }` 切 `severance`
  - 預期:`["drink"]`;`["fried"]`;`["severance","savings"]`(照 `MONEY_TIER_IDS` 順序);`countActiveFilters({ industries: ["drink"], tiers: ["savings","secret"], query: "珍奶" })` 是 3(搜尋字不算)
  - 判斷:`toEqual`、`toBe`
- [x] **UNIT-02** `filterToSearchParams` 和來回轉換(AC-2)— 自動 — ✅ 條件轉網址:空條件空字串、依常數順序、來回轉換相同(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:同上
  - 資料:`EMPTY_FILTER`;`{ industries: ["fried","drink"], tiers: ["secret","severance"], query: "珍奶" }`
  - 預期:第一個 `toString()` 是空字串;第二個 `industry=drink%2Cfried&tier=severance%2Csecret&q=%E7%8F%8D%E5%A5%B6`;轉回 `filterFromSearchParams` 等於排序後的條件
  - 判斷:字串完全相等;`toEqual`
- [x] **UNIT-03** `formatStoreCount`、`formatArea`(AC-8)— 自動 — ✅ 門市數、坪數、金額是否公開各輸入都符合(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:`TypeError: formatStoreCount is not a function`
  - 資料:門市數 `{5,40}`、`{null,18}`、`{3,null}`、`{null,null}`、`{0,1234}`;坪數 `{10,20}`、`{10,null}`、`{null,20}`、`{8,8}`
  - 預期:「直營 5／加盟 40」「加盟 18」「直營 3」「—」「直營 0／加盟 1,234」;「10–20 坪」「10 坪起」「最高 20 坪」「8 坪」;`isMoneyDisclosed`:`undefined` → false、`{min:null,max:null}` → false、`{min:null,max:5}` → true、`{min:0,max:null}` → true
  - 判斷:字串完全相等
- [x] **UNIT-04** `telHref`、`mailtoHref`(規格:安全)— 自動 — ✅ tel:0200000000、tel:0422223333、tel:+886212345678、mailto 正確(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:`Cannot find module …/brand/contactLinks`
  - 資料:`"02-0000-0000"`、`"(04) 2222-3333 #12"`、`"+886-2-1234-5678"`;`"a@b.example.com"`
  - 預期:`tel:0200000000`、`tel:0422223333`(`#` 後面的分機不放進號碼)、`tel:+886212345678`;`mailto:a@b.example.com`
  - 判斷:字串完全相等
- [x] **UNIT-05** `brandIdFrom`(AC-7)— 自動 — ✅ brand 參數:找得到回 id、不存在／空／沒有回 null(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:`Cannot find module …/brand/BrandDetail`(整檔載入失敗)
  - 資料:品牌 `pearl-lab`;參數 `brand=pearl-lab`、`brand=不存在`、`brand=`、沒有參數
  - 預期:`"pearl-lab"`、`null`、`null`、`null`
  - 判斷:`toBe`
- [x] **UNIT-06** `fillCopy`(需求 1、4)— 自動 — ✅ 文案填值、找不到的名稱原樣留著(佐證:`npx vitest run tests/unit` 48 條通過(tree:d43fa27aea7b);來源:測試產生的假資料);先失敗:同上
  - 資料:`"符合 {match} / 全部 {total} 個品牌"` 配 `{ match: 1, total: 11 }`;`"看 {count} 個結果"` 配 `{}`
  - 預期:「符合 1 / 全部 11 個品牌」;「看 {count} 個結果」
  - 判斷:字串完全相等

### 迴歸(REG)

- [x] **REG-01** 既有 e2e 全過(外框、設計範例頁、首頁和試做地圖)— 自動:`npm run test:e2e` 裡 `shell.spec.ts`、`design.spec.ts`、`smoke.spec.ts` 全部通過;外框「清單」分頁走到新頁面時仍標目前頁 — ✅ 既有 `shell.spec.ts`、`design.spec.ts`、`smoke.spec.ts` 全過,外框「清單」分頁走到新頁仍標目前頁(佐證:全套 e2e 61 條通過)
- [x] **REG-02** 主題文案測試 `tests/unit/theme.test.ts` UNIT-02 通過(新加的文字都是非空字串)— 自動 — ✅ `tests/unit/theme.test.ts` UNIT-02 通過(佐證:單元 48 條通過)
- [x] **REG-03** 範例資料改了之後 `tests/unit/brands-schema.test.ts`、`tests/unit/load-brands.test.ts`(11 個品牌)通過 — 自動 — ✅ `brands-schema.test.ts`、`load-brands.test.ts`(11 個品牌)通過(佐證:單元 48 條通過)
- [x] **REG-04** 清單頁不載地圖程式(技術設計:效能)— 自動:打開 `/list/` 的網路請求裡沒有網址含 `leaflet` 的檔、沒有 `tile.openstreetmap.org` 的請求 — ✅ 打開 /list/ 沒有 leaflet 檔和圖磚請求(佐證:`npx playwright test` 全套 61 條通過(tree:d43fa27aea7b);來源:範例資料打包後的靜態檔);先失敗:一寫就過:佔位頁本來就沒載地圖,這條是防護,沒改測試
- [x] **REG-05** 正式資料 0 個品牌時打包不出錯 — 手動:不設 `BRANDS_FILE` 跑 `npm run build`,打開 `out/list/index.html` 看到「符合 0 / 全部 0 個品牌」和空結果文字 — ✅ 不設 `BRANDS_FILE` 用正式資料(0 個品牌)`npm run build` 成功,`out/list/index.html` 有「符合 0 / 全部 0 個品牌」和空結果文字(佐證:指令輸出)

### 防呆對照

- 輸入:搜尋最多 30 字、去前後空白 → 搜尋框 `maxLength=30`、`filterFromSearchParams` 去空白並截 30 字 → ERR-02、UNIT-01
- 資料量:200 個以內不分頁、預設總投資低到高 → 不分頁、`DEFAULT_BRAND_SORT` → UI-01
- 狀態與流程:面板開關、篩選即時套用(手機整頁除外)→ ACT-01、ACT-06、M-ACT-08、STATE-01、STATE-02
- 錯誤:網址參數錯忽略、品牌不存在不開面板 → ERR-01、ERR-03、UNIT-01、UNIT-05
- 權限:所有人都能看 → 不適用(沒有登入)
- 顯示:長名字表格換行、卡片最多兩行;金額格式照 T-003;768px 以下手機版 → UI-01、M-UI-06、UI-02、M-ACT-08
- 體驗:100 毫秒內更新、鍵盤操作 → ACT-11、ACT-10、UI-07
- 安全:外連新分頁加 `rel`、`tel:`／`mailto:` 由畫面組、外部文字當純文字、只收 https → UI-03、UNIT-04、ERR-04

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:eff515d9563fee139663c765662cbe39296ee932(PR 的 CI 上 ACT-11 失敗後修測試,全套 e2e 連跑兩輪 122 條全過)。

## 驗收把關

派 `acceptance-reviewer`(大改動,過程中有 🔴、實作有停下來問,照規定要派)。把關版本:tree:d43fa27aea7b3a13383b35b413ac35f29769d087;第 1 次把關。以下原樣:

結論:有待確認的。12 條驗收條件裡 11 條達成。AC-12 的「用鍵盤換排序」這一步,測試裡是用程式直接選值,不是真的按鍵,所以這條待確認。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 | 不適用 | ✅ 達成 | ACT-01、UNIT-01 | `app/_components/filters/filterParams.ts`、`useFilterUrl.ts`、`FilterPanel.tsx` | 測試選「珍奶鍊金術師」(就是飲料這個職業)和「遣散費就夠」:只剩 teatime-pearl,數字變「符合 1 / 全部 11」,網址出現 `industry=drink&tier=severance`,兩顆按鈕都是選取狀態(`tests/e2e/list.spec.ts:313-325`) |
| AC-2 | 不適用 | ✅ 達成 | ACT-02、UNIT-02 | `useFilterUrl.ts`、`filterParams.ts` | 在新分頁打開同一個網址,剩下的品牌、數字、選取狀態都一樣(`list.spec.ts:327-331`) |
| AC-3 | 不適用 | ✅ 達成 | ERR-01、UNIT-01 | `filterParams.ts` | 打開 `?industry=abc&tier=xyz` 顯示 11 列、沒有按鈕被選取;頁面錯誤和主控台錯誤都是 0(`list.spec.ts:528-539`) |
| AC-4 | 不適用 | ✅ 達成 | ACT-03 | `app/_components/list/EmptyResult.tsx` | 篩到沒結果時表格消失,出現空結果文字;按「清除篩選」後回到 11 列,網址參數清空(`list.spec.ts:334-345`) |
| AC-5 | 不適用 | ✅ 達成 | ACT-04、ACT-05 | `ListScreen.tsx`、`ListToolbar.tsx` | 依總投資排序的順序完全符合,總投資未公開的 donshan-duck 排最後;搜尋「珍奶」只剩 2 個,每個名稱都含「珍奶」(`list.spec.ts:347-371`) |
| AC-6 | 不適用 | ✅ 達成 | ACT-06、ACT-12 | `app/_components/brand/useBrandUrl.ts`、`BrandPanel.tsx`、`ListScreen.tsx` | 點那一列的縣市格:面板打開、焦點在標題、網址加上 `brand=`。按 Esc:面板關閉、`brand` 拿掉、焦點回到那一列的品牌名。面板開著時換品牌,關閉後焦點也回到最後點的那一列(`list.spec.ts:373-400`) |
| AC-7 | 不適用 | ✅ 達成 | ERR-03、UNIT-05 | `useBrandUrl.ts` | `?brand=不存在` 和 `?brand=` 都沒開面板,也沒有錯誤(`list.spec.ts:554-569`) |
| AC-8 | 不適用 | ✅ 達成 | UI-02、UNIT-03 | `app/_components/brand/BrandDetail.tsx`、`lib/brands/format.ts` | 面板顯示整理後的金額和「官網原文:「…」」;沒公開的金額顯示「未公開」;沒有坪數、說明會的品牌,那兩列整列不出現(`list.spec.ts:152-177`) |
| AC-9 | 不適用 | ✅ 達成 | UI-04 | `BrandTable.tsx`、`BrandCards.tsx`、`BrandDetail.tsx` | 電腦清單那一列、手機卡片、面板都有測到;其他列沒有這行字(`list.spec.ts:204-214`)。截圖 `2-電腦詳細面板.png` 我打開看過,列上和面板上都看得到這行字 |
| AC-10 | 不適用 | ✅ 達成 | M-UI-06、M-ACT-08 | `BrandCards.tsx`、`MobileFilterDialog.tsx`、`BrandPanel.tsx` | 手機尺寸:清單是卡片;篩選開成整頁(大小等於手機視窗);底部「看 2 個結果」按了才套用;面板從底部拉起並拉到滿版;按官網按鈕開出新分頁;關閉後焦點回到卡片(`list.spec.ts:231-246, 419-453`)。截圖 `3-手機.png` 有看過 |
| AC-11 | 不適用 | ✅ 達成 | UI-05 | `app/list/page.tsx`、`app/_components/list/ListView.tsx` | 關掉 JavaScript 打開 `?industry=drink`,仍是 11 列,11 個品牌名都在(`list.spec.ts:216-229`) |
| AC-12 | 不適用 | ⚠️ 待確認 | ACT-10 | `FilterPanel.tsx`、`ListToolbar.tsx`、`BrandTable.tsx` | 篩選(Space)、開面板(Enter)、關面板(Esc)、清除(Shift+Tab 再按 Enter)都是真的按鍵。排序那一步只確認 Tab 走得到排序選單,換值是用程式直接選的(`list.spec.ts:479-483`),不是按鍵。plan「實作中補的決定」寫明原因:測試用的瀏覽器按方向鍵不會換值。要補的是在真的瀏覽器手動試一次:Tab 到排序選單,用方向鍵換值,看清單有沒有跟著重排 |

- 多做的:大改動不重做逐條找程式,這裡不查。
- 超出範圍:沒有(`tickets.base`、`wishes.base`、`wishes/W-001～W-006.md` 是 commit 268a04a 帶進來的,plan 已列在「帶著」)。
- 寫死:大改動不在這裡查。
- 影響範圍少列:大改動不在這裡查。
- 兩段判定不一樣:不適用。
- 補驗(2026-12-10):AC-12 排序用方向鍵換值,使用者在瀏覽器手動試過:Tab 到排序選單、方向鍵加 Enter 選「加盟金 低→高」,表格有重排。AC-12 改判 ✅。

## 審查結果

- plan 審查:修正後可做;🔴 六項(網址寫法、焦點回列、外框測試、連結高度、面板按鈕捲動、要自己決定的細節)全部照建議改進 plan 和實作清單,使用者決定 2026-12-10
- 改動審查:三份都看過;🔴 一項(面板開著換品牌後焦點回錯列)實測屬實已修,新增 ACT-12;🟡 安全測試沒測到、費用順序重寫一份已修;分隔符搬到常數檔、架構文件補三條已做;原始色當文字底留著另開單;「搬出單和許願卡」那筆 commit 保留(使用者決定 2026-12-10)
- 完整紀錄:`plan/T-007-review.md`

## 備註

- 待開單(改動審查):在 `app/globals.css` 補「選取底」「提示底」「表頭字」三個用途色,取代清單表格和面板裡直接用的 `--gold-100`、`--cream-50`、`--sky-600`。
- 本機看畫面:`BRANDS_FILE=data/fixtures/brands.sample.json npm run dev`(3002 埠)。
- `/brands/<id>` 品牌頁是 T-009;面板裡的「在新頁開啟」那時再加。
