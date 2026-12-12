# T-010 審查紀錄

## 2026-12-12 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer
結論:修正後可做。方向和範圍都對,查過的前提幾乎都成立;但實作清單有幾處要實作者自己選寫法,有一個新情境沒處理:第一次來的人從分享的品牌連結進站。

🔴 必修(不改會出錯)
- [現在] 作法 10(404 頁)的寫法前後矛盾。範例程式把 `items-center gap-4 p-8 pt-12 text-center` 直接加在 `Card` 上;同一段又說「text-center 不保險,改放內層 div」。`p-8` 跟 `Card` 自帶的 `p-4` 也會撞,兩個樣式誰贏一樣看樣式檔順序。證據:`components/ui/Card.tsx:16,46`、`components/ui/cx.ts` 只是把樣式名串起來,不會去掉重複(已確認)。建議:brief 第 10 步的程式改成 `<Card ribbon={notFound.title} className="w-full max-w-sm"><div className="flex flex-col items-center gap-4 text-center">…</div></Card>`,並刪掉後面那段「不保險」的說明。
- [現在] 作法 15 的「UNIT-02 改名 UNIT-01 的那段斷言」對不上。`tests/unit/theme.test.ts` 本來就有兩條:UNIT-01 驗素材、UNIT-02 驗文案;照字面改會變成兩條都叫 UNIT-01。證據:`tests/unit/theme.test.ts:5,26`(已確認)。建議:plan 作法 15 改成「保留既有兩條的名字,在 UNIT-02 裡改 `intro.body` 的斷言;另外新增一條叫 UNIT-01 的文案原文比對」,或把 plan 的 UNIT-01 改成新的編號(例如 UNIT-06)。
- [現在] 作法 9 的引用路徑給了兩個寫法讓實作者挑。證據:brief 第 9 步寫「`@/app/_components/fillCopy` 或相對路徑」;專案慣例是用相對路徑,例如 `app/list/page.tsx:4`、`app/about/page.tsx:3`(已確認)。建議:改成只寫 `import { fillCopy } from "../../_components/fillCopy"`。
- [現在] 測試 UI-03 的角色圖找不到,UI-01 的內文也沒寫怎麼找。作法 7 包角色圖的外框沒有任何標記。證據:brief 第 7 步的 `<div aria-hidden className=...>`(已確認)。建議:作法 7 的外框加 `data-dialog-hero`;UI-03 寫明用 `[data-dialog-hero]` 量位置;UI-01 寫明內文用 `dialog.getByText("偵測到可轉生的職業 18 種。是否接受轉生?", { exact: true })`。

🟡 建議(不改也能做,但有風險)
- [現在] 開場遇上「網址帶品牌」的情況沒考慮。第一次來的人點分享的品牌連結 `/?brand=…` 進站,品牌面板和開場提示框會同時打開。兩個框各自在整頁監聽 Esc、而且都不攔下,按一次 Esc 兩個框一起關;面板如果比開場晚打開,還會把焦點搶走,AC-8 就不成立。證據:`components/ui/useDialogFocus.ts:38-43,59`(一次關兩個已確認;搶焦點是推測,要看誰先打開)。建議:先在「需要你決定」選做法,再補一條測試「沒有紀錄打開 `/?brand=pearl-lab`」。
- [送出前] REG-03 量不到地圖頁多出捲軸。地圖頁 UI-13 只量地圖區下緣,而地圖區高度是寫死的算式,頁尾變高時它不會動。證據:`tests/e2e/map.spec.ts:248-255`、`app/_components/map/MapScreen.tsx:61`(已確認)。建議:REG-03 改成「`/` 和 `/list/` 在 1280×800 和 768×1024 都量 `scrollHeight ≤ innerHeight`」。
- [送出前] REG-02 量不到新加的那行彩蛋。既有 UI-06 只量頁尾最後一個連結;手機版彩蛋自己一行、排在連結後面。證據:`tests/e2e/shell.spec.ts:189-191`(已確認)。建議:REG-02 改成「另外量 `[data-shell="easter-egg"]` 的下緣 ≤ 底部分頁的上緣」。
- [送出前] 新的測試檔 `intro.spec.ts`、`not-found.spec.ts` 沒寫要攔截地圖圖片(圖磚)。專案規定 e2e 一律攔截、不連外網;ERR-01 又會收集主控台錯誤,沒網路時圖磚載不到就會誤判失敗。證據:`tests/e2e/tiles.ts:3`、`tests/e2e/smoke.spec.ts:5`(已確認)。建議:brief「測試資料」加一句「開 `/` 的測試先呼叫 `stubTiles(page)`」。
- [送出前] 有兩條測試怎麼跑都會過。UI-01 用來比先後的地圖區本來就寫在打包出來的頁面裡,一定比提示框早出現;技術設計要求的「打包出來的頁面不含開場」也沒有測試。ERR-02 去檢查時動畫可能早就播完、從清單消失,清單是空的也算過。證據:`app/_components/map/MapScreen.tsx:72`、`docs/tech-v1.md:227`(已確認)。建議:UI-01 加一步「用 `request.get("/")` 拿回頁面原始碼,不含 `role="dialog"`」;ERR-02 改成提示框一出現就量提示框和遮罩的 `animationDuration`,等於 `1e-05s`(跟 `tests/e2e/design.spec.ts` 的 ERR-02 比法一致)。

⚪ 可略:角色圖的 `-left-[176px]` 不在 `docs/design.md` 規定的間距格數裡,但設計圖本身也用 -200px;`theme/default/copy.ts:24` 應該是 `:23`;彩蛋寫「新寫」,其實可以寫沿用 `app/_components/useIsMobile.ts` 的同款寫法;404 頁沒有標題層級的元素;正式資料是空清單時,開場會顯示「0 種」(現在正式資料有 16 種,不會發生)。

驗收條件對照
- AC-1:作法第 1、2、5、6、8 步;測試 UI-01、UI-03(UI-01 的先後判斷會無條件通過,見 🟡)
- AC-2:作法第 3、5 步;測試 ACT-01、ACT-02、STATE-01
- AC-3:作法第 3、5 步;測試 ACT-04、REG-05
- AC-4:作法第 4、5 步;測試 ACT-06
- AC-5:作法第 3、5 步;測試 ERR-01、UNIT-03
- AC-6:作法第 10 步;測試 UI-04、UI-05、ERR-04
- AC-7:作法第 1、15 步;測試 UI-07、UI-08、UNIT-01
- AC-8:作法第 5 步;測試 ACT-05(從品牌連結進站的情況沒有測試,見 🟡)
- AC-9:作法第 7 步;測試 UI-02
- AC-10:靠既有的全站「減少動態」規則;測試 ERR-02(判斷方式有空檔,見 🟡)

照做檢查:要自己決定的有四處,都已列進 🔴:作法 10 的樣式放哪一層、作法 15 的測試編號、作法 9 的引用路徑、UI-01 和 UI-03 怎麼找到元素。模糊詞檢查腳本跑過,沒有找到模糊詞。

需要你決定
- 第一次來的人點品牌分享連結進站時,開場要怎麼處理:① 照樣跳開場,但開場打開時品牌面板不搶焦點、Esc 只關開場(建議;要多改一點面板或開場的程式,再補一條測試)② 網址帶品牌時這次不跳開場,下次直接進站才跳(這樣改到單上「第一次進站就跳」的行為)③ 不處理,只把這個情況記進潛規則表

已查證:測試設定裡預設帶的「看過開場」,自己另開的瀏覽器分頁也會套用;本機伺服器遇到找不到的網址會回 `out/404.html` 和狀態 404,Next 16.5 根目錄的 `not-found` 可以設分頁標題;範例資料有 18 種職業;空結果和地圖錯誤的文字已經從主題文案拿,跟 `docs/humor.md` 一致;T-004 的三條「重看開場」測試在預設看過開場的情況下仍成立;ERR-01 把瀏覽器儲存整個擋掉不會誤傷別的功能;頁尾在電腦版高度剛好是 9.125rem 扣掉的那段,彩蛋放同一列不會撐高;「減少動態」全站規則在 `app/globals.css:254`。

### 處理
- 🔴 404 頁樣式寫法矛盾:採納,作法 10 和實作清單第 10 步改成對齊和留白寫在卡片內層 `div`,刪掉「不保險」那段。
- 🔴 測試編號重複:採納,plan 的文案原文比對改編號 UNIT-06;作法 15 寫明既有 UNIT-01、UNIT-02 不改名。
- 🔴 引用路徑兩種寫法:採納,作法 9 和實作清單只寫相對路徑 `../../_components/fillCopy`。
- 🔴 角色圖和內文找不到:採納,作法 7 加 `data-dialog-hero`;UI-01、UI-03 寫明找法。
- 🟡 品牌連結進站:使用者決定「先開場、關掉後才開面板」;作法 5 拆出 `useIntro`,作法 6 改 `MapView` 在開場關掉前不給面板品牌;新增 ACT-08、ACT-09;修改檔案加 `useIntro.ts`、`MapView.tsx`、`map/README.md`。
- 🟡 REG-03 量不到:採納,改量 `/`、`/list/` 兩種寬度的整頁捲動高度。
- 🟡 REG-02 量不到彩蛋:採納,另外量彩蛋下緣不被分頁擋住。
- 🟡 新測試沒攔圖磚:採納,實作清單「測試資料」加 `stubTiles`。
- 🟡 兩條測試必過:採納,UI-01 改查打包版原始碼不含提示框;ERR-02 改量提示框和遮罩的動畫時長。
- ⚪ `copy.ts:24` 行號:採納,改 `:23`;彩蛋沿用 `useIsMobile.ts` 寫法:採納,寫進作法 12。其餘 ⚪(間距格數、404 標題層級、0 種)不改。

## 2026-12-12 改動審查
審的版本:tree:f512f8e95fb6cab78a8b95114bc4328108c81e89

### diff-blind-reviewer
結論:需求都有做到;唯一的多改是一份測試結果檔被留在改動裡。

🟡 建議
- [送出前] 多改:`.vitest/json/output.json` 是之前跑單元測試留下的結果檔。單沒提到它,而且 `.gitignore` 沒有排除它,不處理就會被 commit 進去。裡面記的是舊的失敗結果(寫著 `countIndustries is not a function`、找不到 `introStatus`)。我用現在的程式重跑 `tests/unit/intro.test.ts`、`theme.test.ts`、`brands-derive.test.ts`,全部通過,所以這份結果已經過時。證據:/Users/joyce/code/engineer-reborn-map/.vitest/json/output.json。建議:刪掉整個 `.vitest/` 資料夾,或在 `.gitignore` 加一行 `.vitest/`。

⚪ 可略:設計範例頁 `app/design/_components/OverlaySection.tsx:57,74` 的系統提示也加了角色圖和職業數。這是在範例頁展示共用提示框的新功能,不影響正式頁面。頁尾第一句彩蛋沒帶 `docs/humor.md` 括號裡的「(加盟＝複製成功店家)」,那段是給人看的註解,不放進畫面合理(`theme/default/copy.ts:29`)。

高風險改動(對得上需求,但請人工再看):
- 共用元件 `components/ui/SystemDialog.tsx:79-83` 多了一個放角色圖的位置:沒傳圖時畫面跟原本一樣。
- 測試共用設定 `playwright.config.ts:11-15`:所有畫面測試預設帶「看過開場」的紀錄,開場的測試再自己清掉,會影響每一個畫面測試檔。

已查證:需求 1～6、驗收條件 AC-1～AC-10、三條「不做」都對過程序:進站流程(`useIntro.ts:14-22`);兩顆「是」、「略過」、Esc 都會關閉並記下看過(`IntroDialog.tsx:24,32-41`),焦點一打開就落在第一顆按鈕;瀏覽器不能存設定時讀不到當沒看過、寫不進去不報錯(`introSeen.ts`);「重看開場」清掉紀錄後整頁重新載入地圖頁;404 頁有文案和「回到地圖」;空結果、地圖錯誤的文字跟 `humor.md` 一字不差;職業數從資料算出(`page.tsx`、`derive.ts:33`);角色圖檔存在;減少動態由全站規則關掉動畫(`app/globals.css:254`);沒有做成就徽章、新手村、音效、載入動畫。手機尺寸(AC-9)只看程式判斷,沒有實際打開畫面驗證。背景程式:沒有開。

### arch-reviewer
結論:結構沒有變亂。T-010 加的新檔都放在架構文件規定的層。各層之間只往允許的方向引用,沒有模組互相引用。新加的接口也已經補進技術設計。

⚪ 可略:
- 新檔 `.vitest/json/output.json` 是測試跑完產生的輸出檔,但 `.gitignore` 沒把它排除,commit 時會被一起帶進去。
- `lib/brands/derive.ts` 新加的 `countIndustries` 命名沒照品牌領域的 `matches…`／`…Of`／`format…` 規則。命名歸寫法審查管,這裡只順帶提。

建議更新架構文件(`docs/architecture.md`,「新東西放哪」表):
- 加一列「錯誤頁(404)」:放 `app/not-found.tsx`,文字從 `theme.copy.notFound` 拿。
- 加一列「開場流程」:狀態怎麼往下走寫在 `app/_components/intro/introStatus.ts`,`useIntro` 只由地圖頁的 `MapView` 掛;開場關掉前,地圖頁不開品牌面板。

已查證:新檔的引用(`intro/` 四個檔、`shell/` 兩個檔、`app/not-found.tsx`)和改動檔的引用都看過;`SystemDialog` 的 `hero` 由外面傳圖;`countIndustries` 純計算;`"use client"` 新檔沒引用資料入口;畫面層一律從 `@/theme` 拿文案;看過沒的紀錄只在 `introSeen.ts` 讀寫;沒有模組互相引用;改動的檔都在 130 行以內;技術設計接口對得上;不用補新 lint 規則。沒有開背景程式。

### diff-convention-reviewer
結論:大致照專案慣例寫,沒有踩到已知的坑,也沒有資安問題;有幾處不照慣例,都不會讓功能壞掉。

🟡 建議(不照慣例,但不會壞)
- [送出前] 多了一份測試結果檔要被一起提交。`.vitest/json/output.json` 是 Vitest 跑完留下的報告,內容是一次失敗的結果(3 條沒過)。`.gitignore` 沒有擋這個資料夾。證據:`.vitest/json/output.json`;`.gitignore` 已經擋了 `test-results/`、`playwright-report/`。建議:刪掉 `.vitest/` 資料夾,在 `.gitignore` 的 `playwright-report/` 下面加一行 `.vitest/`。
- [送出前] 開場提示框的內容寫了兩份一模一樣的。設計範例頁的 `OverlaySection` 和 `IntroDialog`,角色圖、四角徽章、兩顆「是」、「略過」、內文填數字都各寫一份。證據:`app/design/_components/OverlaySection.tsx:51-75` 對 `app/_components/intro/IntroDialog.tsx:22-46`。建議:`OverlaySection.tsx` 把整段 `<SystemDialog …>…</SystemDialog>` 換成 `<IntroDialog open={open === "dialog"} jobCount={INDUSTRY_IDS.length} onDismiss={close} />`,再拿掉用不到的 `fillCopy`、`Icon` 引入。
- [送出前] 測試裡用型別硬轉,也沒寫原因。證據:`tests/unit/brands-derive.test.ts:110` 寫了 `sample.brands as unknown as Brand[]`。建議:改成先 `const parsed = parseBrandsFile(sample)`,確認 `status === "ok"` 之後拿 `parsed.value.brands` 去算。
- [送出前] 「看過開場」的預設紀錄在測試裡寫了兩份,網址還是手打的。證據:`tests/e2e/intro.spec.ts:7,168-170` 對 `playwright.config.ts:14`。建議:在 `tests/e2e/` 新增一個小檔,匯出「看過開場」的 `storageState`(網址用同一個埠號組),`playwright.config.ts:14` 和 `intro.spec.ts:169` 都改用它。

⚪ 可略:頁尾彩蛋用元件檔最上層會被改寫的變數記住挑中第幾句(`FooterEasterEgg.tsx:10-13`),沒有前例也沒有規則禁止;`SystemDialog` 的 `lg:-left-[176px]` 寫死像素,同檔和 `SidePanel` 早就這樣寫。

碰到 plan 影響範圍沒列的:`tests/raw-imports.d.ts`(讀 `.md` 的型別宣告)、`.vitest/json/output.json`(殘留檔)。

建議補進專案知識:潛規則表或 `tests/README.md`:跑 Vitest 時加了 JSON 報告參數,會在專案根目錄留下 `.vitest/`,而 `.gitignore` 沒擋。

已查證:讀過 `.claude/project.json`、`docs/architecture.md`、`docs/pitfalls.md`、`coding-rules.md`;同類檔案對照 404 頁↔`about`、`list` 頁,開場狀態↔`mapStatus.ts`,彩蛋↔`useIsMobile.ts`,開場提示框↔`OverlaySection.tsx`,新 e2e↔`shell.spec.ts`,數職業測試↔`brands-schema.test.ts`;資安掃過沒有問題,沒有新套件。引用方向歸架構審,這次沒看。沒有開背景程式。

### 處理
- 測試暫存報表 `.vitest/`(三份都提):採納,刪掉資料夾,`.gitignore` 加 `.vitest/`(使用者 2026-12-12 同意動清單外的檔)。
- 開場提示框寫兩份:採納,`app/design/_components/OverlaySection.tsx` 改用 `IntroDialog`,拿掉 `SystemDialog`、`Icon`、`fillCopy` 引入。
- 測試型別硬轉:採納,`tests/unit/brands-derive.test.ts` UNIT-07 改成先 `parseBrandsFile(sample)` 再算。
- 「看過開場」紀錄寫兩份、網址手打:採納,新增 `tests/e2e/introState.ts`(埠號、網址、`INTRO_SEEN_STATE`、`NO_INTRO_STATE`),`playwright.config.ts` 和 `intro.spec.ts` 都改用它;`introSeen.ts` 匯出 `INTRO_SEEN_VALUE`。
- 架構文件補兩列:採納,`docs/architecture.md`「新東西放哪」加「錯誤頁(404)」「開場流程」。
- `tests/raw-imports.d.ts` 不在清單:使用者 2026-12-12 同意保留,補進修改檔案。
- 建議補潛規則 `.vitest/`:`.gitignore` 已擋,不另寫。
- ⚪ `countIndustries` 命名、彩蛋的模組變數、`-left-[176px]`:不改(命名跟同檔 `sortBrands` 一樣是動詞開頭;其餘審查判定不違反慣例)。
