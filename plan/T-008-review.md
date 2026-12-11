# T-008 審查紀錄

## 2026-12-11 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer

結論:修正後可做。範圍沒問題;但有一個會讓手機第一次點地圖點就打開成全高面板的程式缺陷,還有三條測試的判斷量不到該量的東西。

🔴 必修(不改會出錯)
- [現在] 手機第一次打開面板會是全高(85%),不是四成高:頁面是預先產生的,瀏覽器接手時 `useIsMobile` 先回 false,所以 `MapScreen` 一開始傳 `initialSnap="full"`;`BrandPanel` 的 `useState(initialSnap)` 只吃第一次的值,之後只在關面板時才重設。UI-09 會失敗。證據:`app/_components/brand/BrandPanel.tsx:14-19`、`useIsMobile.ts:16`(伺服器端回 false)。已確認(讀程式碼推出來的)。建議:brief 第 2 步從「關閉時 `setSnap("full")` → `setSnap(initialSnap)`」改成「`wasOpen` 改變時(開和關都算)一律 `setSnap(initialSnap)`」;清單頁傳的是 full,行為不變。另外加一條測試:手機打開 `/?brand=fried-knights` 時 `data-snap` 等於 `peek`。
- [現在] AC-6「底部分頁還在」實際上做不到,測試也量不出來:`BottomSheet` 是 `fixed bottom-0 z-40`,底部分頁是 `fixed bottom-0 z-20`,面板會整個蓋住分頁;線框圖的面板是放在分頁上方(`design/mockups/v1.html:149` 的 `bottom:44px`)。UI-09 用「`nav` 可見」判斷,Playwright 的可見檢查不管有沒有被蓋住,所以一定會過。證據:`components/ui/BottomSheet.tsx:41`、`app/_components/shell/BottomTabs.tsx:14`。已確認。建議:UI-09 的判斷加一條「在分頁中心點用 `document.elementFromPoint` 取到的元素在 `nav` 裡」;實作怎麼做見「需要你決定」。
- [現在] UI-02 的結束條件永遠達不到:pearl-lab 和 pourover-bard 座標完全一樣,點合併套件到最大縮放會把點「攤開」,但合併點本身留在畫面上,只是變半透明(不透明度 0.3),所以 `.map-cluster` 不會變成 0 個。證據:`node_modules/leaflet.markercluster/dist/leaflet.markercluster-src.js:868-886`、`:2289`。已確認。建議:plan 的 UI-02「判斷」從「結束時 `.map-cluster` 數量 0、`.map-pin` 數量 3」改成「結束時 `.map-pin` 數量 3,三個外框的左上角兩兩不相等」;步驟 2 改成「反覆點合併點,直到 `.map-pin` 數量 3」。
- [現在] UI-10 量到的不是使用者真的看到點的時間:還在載入時,`MapLoading` 是不透明的一層、`z-[1100]`,會蓋在地圖點上面;但 Playwright 的可見檢查不看有沒有被蓋住,點被蓋著也算看到了。證據:brief 第 9、11 步。已確認。建議:UI-10 的「判斷」從「等第一個 `.map-pin` 或 `.map-cluster` 可見」改成「第一個點可見,而且 `[data-map-loading]` 數量 0」(載入中的畫面兩處都用 `MapLoading`,帶同一個標記)。
- [現在] 照做檢查列出的幾處,實作者要自己決定(細節見下方「照做檢查」那行)。建議:brief 第 10 步刪掉 `MapContainer` 的 `aria-label` 和那句「不吃就…」,只保留第 11 步外層的 `role="region"`;第 11 步改成 `<EmptyResult onClear={() => onUpdateFilter(() => EMPTY_FILTER)} />`,行號改成 `ListScreen.tsx:63`;UI-03 改成「`.map-pin` 外層 `.leaflet-marker-icon` 的 `title`」。

🟡 建議(不改也能做,但有風險)
- [現在] 小卡會被包在 Leaflet 預設的白色泡泡裡,還有內距,字型被換成 Helvetica 12px,跟設計圖的粉框卡不一樣;`map.css` 沒有處理。證據:`node_modules/leaflet/dist/leaflet.css:274-278、487-491、521-525`。已確認。建議:brief 第 7 步加「`.leaflet-popup-content-wrapper`、`.leaflet-popup-tip` 改成透明、不要陰影;`.leaflet-popup-content` 的外距設 0、字型繼承」,BrandMap 的 `Popup` 加 `className="map-popup"` 限定範圍。
- [現在] 清單頁可能還是會下載地圖程式:清單頁頂欄有連到 `/` 的連結,Next 正式版會預先抓那頁的資料;`next/dynamic` 關掉伺服器端產生時,會替動態載入的樣式和程式加預先載入提示,可能連 Leaflet 的樣式和程式一起被拉下來。證據:`app/_components/shell/SiteHeader.tsx:13`。推測。建議:先打包,打開 `/list/` 看網路紀錄確認;真的抓了,處理方式放「需要你決定」。
- [送出前] `shell.spec.ts`、`design.spec.ts` 打開 `/` 時沒有攔截圖磚,改成地圖頁後每次跑測試都會去抓 OpenStreetMap 的真實圖磚;沒網路時圖磚載不到,Chromium 會在主控台記錯誤。證據:`tests/e2e/shell.spec.ts:64、101、143`、`design.spec.ts:310`。已確認。建議:brief 第 16 步加「`map.spec.ts` 的 `stubTiles` 抽到 `tests/e2e/tiles.ts`,shell、design 兩份測試打開 `/` 之前先呼叫」。
- [送出前] 電腦版面板開著時,點別的地圖點,再按那張小卡的「查看職業詳情」,面板關掉後焦點會回到已經關掉的第一張小卡按鈕(按鈕已經不在畫面上)。清單頁為這種情況特別寫了處理,地圖頁沒有,也沒有測試。證據:`components/ui/useDialogFocus.ts:32、61`、`ListScreen.tsx:46-54`。推測。建議:第 11 步加一個效果:`brand` 變成 null 時,把焦點放到 `.leaflet-popup [data-map-card] button`;再加一條測試「面板開著 × 點另一個點 → 按 Esc → 焦點在新小卡的按鈕」。
- [送出前] 地圖區高度寫死 `3.25rem`(頂欄 `h-13`)和 `4rem`(分頁 `h-16`),又多一組跟頂欄、分頁高度連動的數字。證據:brief 第 11 步、`docs/pitfalls.md`「手機底部分頁」那一列。建議:第 18 步加一項,在潛規則表那一列補上「`app/_components/map/MapScreen.tsx` 的地圖區高度也要跟著改」。

⚪ 可略:Leaflet 對地圖容器設了 `#ddd` 底色,不是專案的顏色 token(失敗、載入中有蓋住,影響很小);決策紀錄沒寫不引入 `MarkerCluster.Default.css`(技術設計 `docs/tech-v1.md:373` 原本寫兩個樣式檔都要引入);地圖頁沒有 h1;手機版地圖點和合併點用 Enter 打不開面板。

驗收條件對照
- AC-1:作法第 6、7、10、11 步;測試 UI-01、UI-02(UI-02 判斷要修)
- AC-2:作法第 11、12 步;測試 UI-03
- AC-3:作法第 8、10、12 步;測試 UI-04、UI-05、ACT-01
- AC-4:作法第 10、11、15 步;測試 UI-06
- AC-5:作法第 5、9、10 步;測試 UI-07、UI-08、STATE-03
- AC-6:作法第 2、11 步;測試 UI-09(面板高度有缺陷;「底部分頁還在」沒有作法,測試也量不到)
- AC-7:作法第 10、14 步;測試 UI-10(判斷要修)
- AC-8:作法第 4、10 步;測試 UI-11

照做檢查:模糊詞腳本跑過,沒有模糊詞。要自己決定的地方:brief 第 10 步 aria-label 用「不吃就…」二選一,而且跟第 11 步的 region 重複;第 11 步 `EmptyResult onClear={...}` 沒寫內容;第 11 步引用的 `ListScreen.tsx:66` 是 `clear`,`countFor` 在第 63 行;UI-03「那個點的 `title`」沒說是哪個元素,`title` 在外層 `.leaflet-marker-icon` 上,`.map-pin` 本身沒有。以上都已列進 🔴。

需要你決定
- 手機面板蓋住底部分頁(AC-6):① 共用元件 `BottomSheet` 加一個「離底部多高」的設定,地圖頁傳 4rem,面板就停在分頁上方,跟線框圖一樣(建議;要改 plan 的「不改共用元件」,清單頁不傳,行為不變)② 不改元件,跟清單頁一樣讓面板蓋住分頁,單上 AC-6 改成「關掉面板後分頁還在」。
- UI-10 的圖磚要不要一起限速:① 照共同前置攔截圖磚,只量程式和資料,另外把「載入中那層消失」列進判斷(建議;結果穩定)② 不攔截,去抓真實圖磚,量到的最接近真實情況,但測試結果會看 OpenStreetMap 當下快不快。
- 如果打包後確認清單頁有預先抓地圖程式:① 只把頂欄和底部分頁的「地圖」連結關掉預先載入(建議;改到外框,點地圖時會慢一點點)② 放寬 AC-4,只檢查有沒有下載圖磚。

已查證:`useIsMobile` 和 `BrandPanel` 各只有一個地方引用;spike-map 只出現在 smoke.spec 和 `app/README.md`;範例資料 20 個品牌都只有一筆總部、座標跟 brief 寫的一樣;plan 用到的文案、素材、顏色 token、`ROUTES`、`EXTERNAL_LINKS`、`filterToSearchParams` 都存在;Leaflet 1.9.4 的地圖點有 `role=button`,按 Enter 會打開小卡;圖磚載入失敗時一樣會觸發 `load` 事件,用它判斷「載入失敗」可行;引用規則的限制沒被違反;plan 和 brief 引用的其他行號都對得上(`ListScreen.tsx:66` 除外,已列進 🔴)。

### 處理
- 🔴 手機第一次打開面板是全高:使用者決定手機打開就 85%(跟清單頁一樣),地圖頁不加 initialSnap,問題不存在。

## 2026-12-11 改動審查
審的版本:tree:6c4e43a36e8a469a3623e1ef27eaf17adcad8d7c

### diff-blind-reviewer

結論:需求都有做到。沒有找到哪組輸入會得到錯的結果,有一處要你決定。

需要你決定
- 地圖程式本身下載失敗的情況沒有處理。「載入失敗」畫面只在圖磚(地圖底圖的小方塊圖片)全部載不到時出現。如果是 Leaflet 那包程式下載失敗(例如網路剛好斷掉),畫面會一直停在「載入中」,或整頁出錯,不會出現「改看清單／重新載入」。證據:/Users/joyce/code/engineer-reborn-map/app/_components/map/MapScreen.tsx:22(`dynamic(() => import("./BrandMap"), { ssr: false })` 沒有處理錯誤)、/Users/joyce/code/engineer-reborn-map/app/_components/map/mapStatus.ts:8-12(只看圖磚事件)。這是推測,沒有實際跑過。不過頁面上常駐的「改看清單」連結還在,使用者仍有地方可以走。① 維持現狀:需求 7 解讀成「圖磚載不到」(建議) ② 補上:程式下載失敗時也把狀態改成失敗

高風險改動(對得上需求,但請人工再看):
- 共用元件 /Users/joyce/code/engineer-reborn-map/components/ui/BottomSheet.tsx:309 新增 `bottomInset`,沒傳時跟原本一樣。
- `useIsMobile` 從 brand 資料夾搬到 /Users/joyce/code/engineer-reborn-map/app/_components/useIsMobile.ts,內容沒變。
- 清單頁和地圖頁共用的 /Users/joyce/code/engineer-reborn-map/app/_components/brand/BrandDetail.tsx:80:表格外框從內側陰影改成真的 2px 邊框(`border-2`),會多佔一點空間;兩個表格(第 113、127 行)都吃這個設定。

⚪ 可略:刪掉試做地圖頁 `app/spike-map/`(原本就註明正式地圖頁做好後要刪);靜態伺服器改成壓縮回傳 /Users/joyce/code/engineer-reborn-map/scripts/serve-static.mjs:389-393,是為了量 AC-7 的 4G 速度;design、shell、smoke 三份測試補上圖磚攔截,shell 的 ACT-05 改成用關於頁;這些都是配合首頁換成地圖頁的測試調整,沒有碰到「不做」清單。

已查證:9 條需求都對過。(需求 1～9 逐條對照,見原回報;實際跑過 tests/unit/map-status.test.ts 全過,e2e 沒跑。)

### diff-convention-reviewer

結論:整體照專案慣例寫,沒踩到已知的坑,也沒有資安問題;有幾處寫法跟專案既有做法不一致,都不會壞。

🟡 建議(不照慣例,但不會壞)
- [送出前] 表格外框顏色直接寫了底層色票,沒用專案的語意 token。證據:`app/_components/brand/BrandDetail.tsx:80`。慣例出處:`app/globals.css` 有 `--border-color-default: var(--cream-300)`,同樣畫 2px 框線的 `app/_components/shell/SiteFooter.tsx:13`、`app/_components/filters/MobileFilterDialog.tsx:55` 都寫 `border-2 border-default`。建議:改成「`border-2 border-default`」。
- [送出前] 前往清單頁的網址是在畫面元件裡自己拼字串。證據:`app/_components/map/MapScreen.tsx:54-55`。慣例出處:`app/_components/links.ts` 開頭寫「不手拼網址」、`coding-rules.md`「路徑、網址:用共用函式組」。建議:在 `app/_components/filters/filterParams.ts` 加一個組「清單頁加篩選參數」網址的函式,MapScreen 改成呼叫它。
- [送出前] 「改看清單」這句文案在主題檔裡有兩份。證據:`theme/default/copy.ts:20`(`mapError.toList`)和 `:22`(`map.toList`)。慣例出處:`coding-rules.md`「同一條規則只寫一處」。建議:拿掉 `map.toList`,常駐連結改用 `mapError.toList`;或讓兩處共用同一個鍵。

⚪ 可略:疊在地圖上的層級數字(1000、1050、1100)散在 `MapOverlays.tsx` 和 `MapScreen.tsx:80、85`,可以集中到 `mapConfig.ts`;`map.css` 的合併點數字自己寫了字級和字重(18px、900),沒用 `type-*`;`BrandMap.tsx:68` 的 `minWidth={288}` 跟小卡的 `w-72` 是同一個寬度,兩邊各寫一次;`map.spec.ts` 有 430 行,超過架構文件「300 行」的警訊(`list.spec.ts` 已經 631 行,前例就有)。

需要你決定
- 地圖載入失敗的卡片外殼,跟清單頁「沒有結果」的卡片外殼一模一樣(`MapOverlays.tsx:24`、`EmptyResult.tsx:10`)。① 抽成常數放 `app/_components/` 最上層兩邊共用(建議) ② 維持兩份。
- 地圖小卡「資金門檻標籤加總投資」跟清單頁手機卡片幾乎一樣(`BrandPopupCard.tsx:23-31`、`BrandCards.tsx:37-49`)。① 先維持兩份,等第三個地方用到再抽(建議) ② 現在就抽。

建議補進專案知識:潛規則表補電腦版 `100dvh-9.125rem` 在 `ListScreen.tsx` 和 `MapScreen.tsx` 各一份;Leaflet 圖層 z-index 400～1000、地圖區要 `isolate`。

已查證:讀了專案設定、架構文件、潛規則表、coding-rules、security,逐檔讀完 `app/_components/map/`;資安:圖示和來源標示的 HTML 只來自主題檔和站內常數;沒有新增套件、沒動 CI;改動的檔都在 plan 的影響範圍裡。

### arch-reviewer

結論:結構沒有變亂。引用方向都符合架構文件,地圖模組的拆法也對得上技術設計。有一個跨模組引用架構文件沒寫到,需要你決定。

需要你決定
- 地圖畫面直接拿清單模組的「沒有結果」區塊來用(`MapScreen.tsx:15` 引用 `../list/EmptyResult`)。① 維持現在這樣,在架構文件補一句「區塊元件可以跨模組直接引用,不搬」(建議) ② 把 `EmptyResult.tsx` 搬到 `app/_components/` 最上層。

建議更新架構文件:補一條「地圖程式只能透過 `MapScreen` 的動態載入進來」(目前只寫在 map/README、由 e2e UI-06 把關);開頭「更新:」補 T-008;補「區塊元件被第二個模組用到時怎麼處理」。

⚪ 可略:地圖區高度寫死頂欄和分頁高度(已記進 pitfalls、有 e2e 量)。

已查證:map 資料夾每個檔的引用方向、`mapStatus.ts` 純計算、只有 `MapScreen` 動態載入 `BrandMap`、只有 `app/page.tsx` 引用地圖模組、每個檔 100 行以內、`BottomSheet` 只加 `bottomInset`、ESLint 沒報錯。
