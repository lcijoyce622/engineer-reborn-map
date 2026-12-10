# T-002 審查紀錄

## 2026-12-10 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer
結論:修正後可做。方向、範圍和上游對照都對得上。問題集中在實作清單裡幾個寫錯的變數名、幾條一定會失敗的測試,還有元件互動狀態的樣式沒寫完。

🔴 必修(不改會出錯)
- [現在] 焦點框和迴歸測試用到不存在的變數。證據(已確認):實作清單 3c 把用途色直接接到原始色,沒有 `--border-focus`、`--border-focus-on-dark`、`--page` 這幾個中間變數,但 3f 的焦點框寫 `var(--border-focus)`,REG-02 也拿 `--page` 來比。建議:3f 改成 `var(--navy-900)`／`var(--gold-300)`;REG-02 改成等於 `--cream-100` 的值。
- [現在] UI-06 要求 `content-type` 是 `image/webp`,但 `scripts/serve-static.mjs:9-19` 副檔名對照表沒有 webp、`:66` 找不到就用預設類型,必定失敗。建議:對照表加 `".webp": "image/webp"`,列進修改檔案。
- [現在] ERR-01 的判斷一定不過:圖示區還有門檻、裝飾等不被攔截的圖;`Icon` 用 `loading="lazy"`,畫面外的圖不會發請求。建議:判斷改成先捲到圖示區,`img[src*="/theme/default/jobs/"]` 數量為 0;UI-06 量尺寸前也先捲到圖示區。
- [現在] UI-02 的「滑過」比對會失敗:按鈕滑過用 `brightness-105`(濾鏡),UI-02 只比背景和陰影。建議:加比 `filter`。
- [現在] 元件狀態樣式沒寫完:secondary 按鈕、FilterChip、Card 的滑過和按下沒有值;亮面按鈕按下怎麼覆蓋 `@utility gloss-*` 的整串 box-shadow 沒寫;選取的 `ring-4` 也走 box-shadow 會互相蓋掉(推測);`data-preview="focus"` 怎麼強制顯示焦點框沒寫。建議:逐一補上;按下和選取另寫 `gloss-primary-pressed` 這類 utility 或在 utility 裡用 `&:enabled:active`、`&[aria-pressed=true]` 整串重寫;補 `[data-preview=focus] { outline: 2px solid var(--navy-900); outline-offset: 2px }`。
- [現在] 手機上會有按鈕不到 44px:只有 Button 寫 `min-h-11`;FilterChip 套標籤樣式;範例頁的「重播」「打開側邊面板」沒說用什麼按鈕。建議:FilterChip 加 `min-h-11`;範例頁所有按鈕一律用 `Button`。
- [現在] eslint 規則的寫法 plan 和實作清單講反(plan 說加在 A 組不另開,實作清單說拆兩組;`eslint.config.mjs:51` A 組同時管 `app/**`、`theme/**`)。建議:統一成拆成兩組、檔案不重疊。
- [現在] 側邊面板的關閉動畫做不出來:同時寫「關閉用 `--duration-fast`」和「`open` 為 false 時不渲染」。建議:二選一寫死,例如關閉不做動畫。
- [現在] STATE-01 沒法照寫:停用樣本沒有自己的點擊計數;Playwright 對停用按鈕 `click()` 會等到逾時。建議:停用樣本有自己的 `data-click-count`;用 `click({ force: true })`。
- [現在] 對比檢查表沒寫用哪個變數(`'var(text)'` 只是佔位),比法也沒擋透明背景。建議:`CONTRAST_PAIRS` 存寫死的 class 字串(`{ textClass: 'text-primary', bgClass: 'bg-page' }`);UI-05 加「背景不是 `rgba(0, 0, 0, 0)`」。
- [現在] `Icon` 只收一個 `size`,開場角色 240×360 沒法表達。建議:改成 `width`、`height?`。
- [現在] 開場文案不是照原文:`docs/humor.md:14`、`docs/product.md:95` 是「是否接受轉生?」加「是」「是」;實作清單多了「偵測到可轉生的職業 30 種」(職業只有 10 種),第二顆按鈕改成「略過」。建議:`intro.body` 改成「是否接受轉生?」。

🟡 建議
- [現在] 職業色、門檻色變數可能不會被輸出(Tailwind 只輸出原始碼裡寫出完整名字的變數,推測)。建議:`assets.ts` 的變數名逐字寫出,不用樣板字串拼。
- [送出前] 圖片在 React 接手前就載入失敗時收不到 `onError`,會留破圖(推測)。建議:掛載後 `img.complete && naturalWidth === 0` 直接切錯誤狀態。
- [送出前] 素材交回來前圖片 404 會讓 ERR-03 失敗。建議:備註寫 ERR-03 等素材到齊才驗。
- [送出前] 元件直接用原始色、提示框底色用放射漸層,不在「跟通用規則不同的地方」。建議:第 15 步補上這兩點,或改用用途色。
- [送出前] 範例頁元件放 `app/design/_components/`,架構文件只寫給試做頁和暫時頁。建議:作法 18 的 `docs/architecture.md` 補一列。

⚪ 可略:作法 10 的 `ribbonAccent` 實作清單沒有;ERR-01 職業名出現好幾次要 `.first()`;`sm` 按鈕在平板寬度只有 32px;Tailwind 4.3.5 離線無法確認版本;Tag 只有一般狀態。

需要你決定
- 開場提示框的按鈕怎麼配:① 照產品文件放兩顆「是」,另外加一個「略過」(建議) ② 「是」「略過」兩顆,要回頭改產品文件。

已查證:lint 分組(`eslint.config.mjs:51-53`)、`next.config.ts`、`playwright.config.ts`、`vitest.config.mts`、`app/layout.tsx:12`、型別與技術設計一致、職業和門檻名跟產品文件一致、線框圖頁面、緞帶小樣、素材規格表、試做地圖頁自己引入 Leaflet 樣式。

### 處理
使用者決定:全部照改(🔴、🟡),開場照產品文件。
- 焦點框和迴歸測試變數:採納,實作清單 3f 改用 `--navy-900`／`--gold-300`;plan REG-02 改比 `rgb(251, 247, 238)`。
- 靜態伺服器不認 webp:採納,plan 加作法 13b、修改檔案加 `scripts/serve-static.mjs`。
- ERR-01 判斷:採納,plan ERR-01 改成捲到圖示區後 `img[src*="/theme/default/jobs/"]` 為 0;UI-06 先捲到圖示區、等 `complete`。
- UI-02 滑過比對:採納,加比 `filter`。
- 元件狀態樣式:採納,實作清單「第 7～13 步共通寫法」補滑過、按下(utility 內 `&:enabled:active` 整串重寫)、選取(陰影串最後加一圈,不用 ring)、focus 預覽。
- 手機 44px:採納,FilterChip 加 `min-h-11`;範例頁所有按鈕用 `Button`。
- eslint 講反:採納,plan 作法 6 和影響範圍統一成 A 組拆兩組。
- 關閉動畫:採納,三個彈出元件關閉都不做動畫。
- STATE-01:採納,停用樣本有自己的計數,用 `click({ force: true })`。
- 對比表變數:採納,`CONTRAST_PAIRS` 改存逐字的 class;UI-05 加擋透明背景。
- Icon 長方形:採納,props 改 `width`、`height?`。
- 開場文案:採納,`intro.body` 改「是否接受轉生?」,兩顆「是」加「略過」小字。
- 🟡 變數名逐字寫出、Icon 掛載前失敗、ERR-03 等素材、design.md 補兩個例外、architecture 補一列:全部採納,分別改在實作清單第 5、13、15 步和 plan 備註、作法 18。
- ⚪:`ribbonAccent` 已從 plan 拿掉(實作清單註明沒有);ERR-01 加 `.first()`;其他不改。

## 2026-12-10 改動審查
審的版本:tree:83905f8d4cebed7e3c1969d6105ecdabe3040b5b

### diff-blind-reviewer
結論:需求都有做到。有兩處需要人決定,另有兩條要使用者本人確認的驗收(風格選定、設計圖定案)沒辦法從程式判斷。

需要你決定
- 主要按鈕(青綠亮面)的白字,實際畫面上可能不到 4.5:1(AC-6)。對比檢查區塊拿純色 `bg-action-primary` 來算是 4.98;但按鈕實際的底是由上往下的漸層,上半部還疊了一層白色高光(`app/globals.css:204-214`)。照漸層算字所在的高度:36% 位置 3.15、46% 位置 4.00,60% 才有 4.98。按鈕字 16px 粗體,門檻 4.5。推測值,沒在瀏覽器實測。① 把高光和漸層上端調深(建議) ② 保留現狀,以純色那組當判準
- `design/references/gemini/1-jobs.png` 原圖裡的便利商店有很像真實超商的條紋和「7」字招牌;畫面用的已換成重畫版,但原圖還在公開 repo,跟需求 6 衝突。① 從 1-jobs.png 抹掉這格或換掉(建議) ② 保留當參考
- AC-2「每個元件」都要五種狀態;範例頁只有按鈕、篩選按鈕、卡片排出狀態(`ComponentSection.tsx:58-113`),標籤只排樣式、面板和提示框只有打開按鈕。判斷是刻意不做。① 在 `docs/design.md` 寫明「只有能點的元件有狀態」(建議) ② 幫 Tag 補停用、選取

高風險改動:`app/layout.tsx` 全域樣式影響首頁和試做地圖頁;`eslint.config.mjs` 分組拆開;`components/ui/` 整批新元件含 `useDialogFocus.ts`;`package.json` 加兩個套件。

已查證:需求 1～7 逐條對過;需求 5 lint 有擋;AC-3 各按鈕手機 44px;AC-4 焦點框、Esc、焦點回去、困住焦點;AC-5 檔數、檔名、尺寸;typecheck、lint、unit 通過(e2e 沒跑)。無法從程式判斷:AC-1 使用者是否看過 2～3 個方向(小樣檔現在只剩 B3)、AC-7 使用者是否定案;設計圖有六頁。需求以外的順帶小改動可以不管。

### diff-convention-reviewer
結論:大體照專案慣例寫,有幾處不照:元件裡寫了色碼、同一份清單或樣式各寫兩份、定義好的 token 沒用上。沒有資安問題,也沒踩到已知的坑。

🔴 必修:無。

🟡 建議
- [送出前] 元件裡直接寫了色碼:`components/ui/Button.tsx:26-27`(`rgb(255_255_255/0.12)`、`/0.2`)、`FilterChip.tsx:33`(`rgb(31_42_68/0.1)`)、`SystemDialog.tsx:24`(`rgb(0_0_0/0.25)`)、`TokenSections.tsx:15`。建議:`:root` 加 `--white-a12`、`--white-a20`、`--navy-900-a10`、`--navy-900-a15`、`--black-a25`,元件改用變數。
- [送出前] `app/globals.css:207,249,291,296` 亮面樣式直接寫白色半透明色碼。建議:一起開高光色變數。
- [送出前] 焦點框跳過 `--border-color-focus`、`--border-color-focus-on-dark`,直接寫原始色(`app/globals.css:337,342`)。建議:改用這兩個 token。
- [送出前] `app/design/_components/tokens.ts:42-43` 自己寫了職業和門檻 id,`:126-140` 手抄職業名稱。建議:改從 `@/theme` 拿 `INDUSTRY_IDS`、`MONEY_TIERS`、`theme.assets` 的名稱;`bgClass` 照舊逐字寫。
- [送出前] `SidePanel.tsx:30`、`BottomSheet.tsx:39` 用 `shadow-[var(--shadow-overlay)]`,已經有 `shadow-overlay`。建議:改成 `shadow-overlay`。
- [送出前] 「進場往上淡入、減少動態只淡入」的 class 寫了好幾份(`BottomSheet.tsx:41`、`SystemDialog.tsx:75`、`tokens.ts:104`、`SidePanel.tsx:30`、`SystemDialog.tsx:68`)。建議:`globals.css` 加 `@utility enter-rise`、`@utility enter-right`。
- [送出前] `components/ui/Tag.tsx:17` 的 `as CSSProperties` 沒寫原因。建議:加註解「CSS 自訂屬性不在 CSSProperties 型別裡」。

⚪ 可略:兩個 gloss 的左上小亮點一模一樣可抽共用;`--ease-exit` 沒人用;`tokens.ts` 的 `group` 沒人讀;`contrastOf` 不必匯出;SidePanel、BottomSheet 找第一個焦點的寫法重複;`FilterChip` 沒用 hook 卻標了 `"use client"`。

需要你決定
- 共用元件寫死給人看的字「關閉」「展開」「收起」(`SidePanel.tsx:36`、`BottomSheet.tsx:47,58`)。① 元件多收 `closeLabel`、`expandLabel`、`collapseLabel`,文案放 `theme/default/copy.ts`(建議) ② 維持現狀,README 註明例外

建議補進專案知識:全域「減少動態」把所有動畫壓到 0,之後的 Leaflet 縮放動畫也會吃到;Tailwind class 要逐字寫出才會產生,不能用樣板字串拼。

已查證:專案慣例文件、新套件是正牌且鎖版本、沒有安裝腳本、沒有金鑰、沒有 `any`、沒有除錯輸出;碰到的東西都在 plan 影響範圍內。

### arch-reviewer
結論:結構沒變亂。引用方向都照架構文件走,lint 也補上了「頁面只能從 `@/theme` 拿素材」。只有兩處小問題,另外一件「職業名稱放哪」要你決定。

🟡 建議
- `app/globals.css` 共 361 行,碰到「單一檔案超過 300 行」的警訊;第 203–312 行是 `gloss-*` 和 `system-dialog-frame`。建議:搬到 `app/styles/effects.css`,`globals.css` 用 `@import` 引入,並寫進架構文件;或在架構文件註明樣式檔例外。
- `app/design/_components/tokens.ts:42-43` 自己寫了產業和門檻清單。建議:改 `import { INDUSTRY_IDS, MONEY_TIERS } from "@/theme"`。

⚪ 可略:e2e 測試檔 327 行;e2e 讀 `tokens.ts`(README 已寫明);主題層沒擋引用 `app/`、`components/`(架構文件本來就沒列)。

需要你決定
- 職業名稱和門檻名稱放哪一層:技術設計說放 `lib/brands/constants.ts`(docs/tech-v1.md 第 209 行),架構文件說給人看的文字放主題素材;這次放在 `theme/default/assets.ts`,合併後會有兩處。① 名稱留在主題素材,常數檔只放 id 和門檻金額,id 清單合併時改從常數檔拿;技術設計第 209 行改掉(建議) ② 照技術設計,名稱放常數檔,合併時把 `assets.ts` 的 `label` 拿掉

建議更新架構文件:「新東西放哪」加「全域樣式拆出去的共用樣式 `app/styles/`」(如果拆檔)、「設計 token 放 `app/globals.css`」;「主題素材」那列講清楚職業名、門檻名稱歸哪一層。

已查證:引用方向、沒有讀寫檔案、沒有金額計算、沒有繞圈引用;`postcss.config.mjs`、`scripts/serve-static.mjs`、`package.json` 和 plan 對得上。

### 處理
使用者決定:全部照建議改。
- 主要按鈕白字對比(盲審):實測證實(改前按鈕高度 30% 處 2.79、50% 處 4.48)。採納,高光只留上面三成、底色從 `teal-600` 起,改在 `app/styles/effects.css` 的 `gloss-primary`;改後實測 25%～75% 高度 4.62～7.19。
- 原圖超商招牌(盲審):採納,`design/references/gemini/1-jobs.png` 第 4 格抹成透明。
- 只有能點的元件有狀態(盲審):採納,寫進 `docs/design.md`「元件」。
- 元件寫色碼(慣例):採納,`app/globals.css` 加 `--white-a*`、`--navy-a*`、`--black-a25`;`Button`、`FilterChip`、`SystemDialog`、`TokenSections` 改用變數。
- 亮面色碼(慣例):採納,`effects.css` 全部改用變數。
- 焦點框 token(慣例):採納,改用 `--border-color-focus`、`--border-color-focus-on-dark`。
- 範例頁清單兩份(慣例、架構):採納,`tokens.ts` 改從 `@/theme` 拿 id 和名稱。
- `shadow-overlay`(慣例):採納,`SidePanel`、`BottomSheet` 改用 class。
- 進場動畫重複(慣例):採納,`effects.css` 加 `enter-fade`、`enter-right`、`enter-rise`、`pop-once`;範例頁三個動態樣本是在示範不同時間,保留各自的寫法。
- `as CSSProperties` 原因(慣例):採納,`Tag.tsx` 加註解。
- 元件內建文字(慣例):採納 ①,`SidePanel` 收 `closeLabel`、`BottomSheet` 收 `labels`,文案放 `theme/default/copy.ts` 的 `ui`。
- 全域樣式超過 300 行(架構):採納,特效搬到 `app/styles/effects.css`,架構文件加兩列。
- 職業名稱放哪(架構):採納 ①,名稱留主題素材;`docs/tech-v1.md` 常數段改寫並記決策。
- ⚪:兩個亮點抽成共用 `gloss-spark`;其他不改。
- AC-1 佐證(盲審提到小樣檔只剩 B3):四輪小樣截圖存進 `design/references/directions/`。
